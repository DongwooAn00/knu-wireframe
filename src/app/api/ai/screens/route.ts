import {
  applyHtmlRegionPatch,
  findHtmlPatchRegion,
} from "@/lib/html-region";
import { normalizeHtmlDocument } from "@/lib/html-screen";
import { loadScreenKnowledge } from "@/lib/knowledge/knowledge-loader";
import {
  buildScreenGenerationPrompt,
  buildScreenPatchPrompt,
} from "@/lib/screen-ai-prompt";
import { detectScreenRequestMode } from "@/lib/screen-request-mode";
import type { ScreenDocument } from "@/types/screen";

export const runtime = "nodejs";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";
const DEFAULT_MODEL = "gemini-3.6-flash";
const MAX_REQUEST_LENGTH = 20_000;

interface GenerateScreenRequest {
  request?: unknown;
  screen?: unknown;
}

interface GeminiInteraction {
  status?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
  error?: {
    message?: string;
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Gemini API 키가 설정되지 않았습니다. .env.local에 GEMINI_API_KEY를 추가해 주세요.",
      },
      { status: 503 },
    );
  }

  let body: GenerateScreenRequest;
  try {
    body = (await request.json()) as GenerateScreenRequest;
  } catch {
    return Response.json(
      { error: "요청 본문이 올바른 JSON 형식이 아닙니다." },
      { status: 400 },
    );
  }

  const userRequest =
    typeof body.request === "string" ? body.request.trim() : "";
  if (!userRequest) {
    return Response.json(
      { error: "만들거나 수정할 화면을 설명해 주세요." },
      { status: 400 },
    );
  }
  if (userRequest.length > MAX_REQUEST_LENGTH) {
    return Response.json(
      { error: "화면 요청은 20,000자 이하로 입력해 주세요." },
      { status: 400 },
    );
  }
  if (!isScreenDocument(body.screen)) {
    return Response.json(
      { error: "현재 화면 정보가 올바르지 않습니다." },
      { status: 400 },
    );
  }

  const operation = detectScreenRequestMode(userRequest, body.screen);
  const knowledge = await loadScreenKnowledge(userRequest, body.screen);
  if (knowledge.unknownUdcIds.length) {
    return Response.json(
      {
        error: `정의되지 않은 UDC입니다: ${knowledge.unknownUdcIds
          .map((id) => `@${id}`)
          .join(", ")}`,
      },
      { status: 400 },
    );
  }
  const currentHtml =
    body.screen.renderMode === "html" ? body.screen.html ?? "" : "";
  const conversationContext = buildConversationContext(body.screen);
  const previousTargetSpecId = getPreviousTargetSpecId(body.screen);
  const patchRegion =
    operation === "update" &&
    currentHtml &&
    knowledge.requiredUdcIds.length === 0
      ? findHtmlPatchRegion(userRequest, currentHtml, previousTargetSpecId)
      : null;
  const prompt = patchRegion
    ? buildScreenPatchPrompt(
        userRequest,
        body.screen,
        patchRegion,
        knowledge.content,
        conversationContext,
      )
    : buildScreenGenerationPrompt(
        userRequest,
        body.screen,
        operation,
        knowledge.content,
        conversationContext,
        knowledge.requiredUdcIds,
      );

  try {
    const geminiResponse = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
        system_instruction: patchRegion
          ? "대학 내부 서비스 화면의 지정된 HTML 요소만 수정합니다. 지정된 JSON 형식만 출력합니다."
          : "요청된 대학 내부 서비스 화면설계서를 작성합니다. 최종 답변에는 완성된 HTML 문서만 출력합니다.",
        input: prompt,
        generation_config: {
          max_output_tokens: patchRegion ? 12_000 : 32_768,
          thinking_level: "low",
        },
        ...(patchRegion
          ? {
              response_format: {
                type: "text",
                mime_type: "application/json",
                schema: {
                  type: "object",
                  additionalProperties: false,
                  required: ["targetSpecId", "replacementHtml", "summary"],
                  properties: {
                    targetSpecId: { type: "string" },
                    replacementHtml: { type: "string" },
                    summary: { type: "string" },
                  },
                },
              },
            }
          : {}),
      }),
      cache: "no-store",
    });

    const result = (await geminiResponse.json()) as GeminiInteraction;
    if (!geminiResponse.ok) {
      console.error("Gemini API error", geminiResponse.status, result);
      return Response.json(
        {
          error:
            result.error?.message ||
            "Gemini가 화면을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        },
        { status: geminiResponse.status },
      );
    }

    const outputText = extractOutputText(result);
    if (!outputText) {
      return Response.json(
        { error: "Gemini 응답에서 HTML 문서를 찾지 못했습니다." },
        { status: 502 },
      );
    }

    let generatedHtml: string;
    let patchSummary: string | undefined;
    if (patchRegion) {
      const patch = parsePatchResponse(outputText);
      if (patch.targetSpecId !== patchRegion.spec.id) {
        throw new Error("Gemini가 요청하지 않은 기능을 수정하려고 했습니다.");
      }
      generatedHtml = applyHtmlRegionPatch(
        currentHtml,
        patchRegion,
        patch.replacementHtml,
      );
      patchSummary = patch.summary;
    } else {
      generatedHtml = outputText;
    }

    const normalizedHtml = normalizeHtmlDocument(generatedHtml);
    const missingUdcIds = knowledge.requiredUdcIds.filter(
      (id) => !hasUdcMarker(normalizedHtml, id),
    );
    if (missingUdcIds.length) {
      return Response.json(
        {
          error: `Gemini 생성 결과에 필수 UDC가 포함되지 않았습니다: ${missingUdcIds
            .map((id) => `@${id}`)
            .join(", ")}`,
        },
        { status: 422 },
      );
    }

    return Response.json({
      html: normalizedHtml,
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
      operation,
      knowledgeSources: knowledge.sources,
      requiredUdcIds: knowledge.requiredUdcIds,
      patch: patchRegion
        ? {
            targetSpecId: patchRegion.spec.id,
            targetName: patchRegion.spec.name,
            summary: patchSummary,
          }
        : null,
      summary:
        patchSummary ??
        (operation === "create"
          ? "사용자 요청을 반영해 새 화면을 생성했습니다."
          : "사용자 요청을 반영해 화면 전체를 수정했습니다."),
    });
  } catch (error) {
    console.error("Screen generation failed", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "화면 생성 중 알 수 없는 오류가 발생했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

function hasUdcMarker(html: string, udcId: string): boolean {
  const escapedId = udcId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    `\\bdata-udc-id\\s*=\\s*(?:"${escapedId}"|'${escapedId}')`,
    "i",
  ).test(html);
}

function buildConversationContext(screen: ScreenDocument): string {
  const recentTurns = (screen.conversation ?? []).slice(-5);
  if (!recentTurns.length) return "";

  return recentTurns
    .map(
      (turn, index) =>
        `${index + 1}. 요청: ${turn.request}\n   대상: ${
          turn.targetName || turn.targetSpecId || "화면 전체"
        }\n   결과: ${turn.summary}`,
    )
    .join("\n");
}

function getPreviousTargetSpecId(screen: ScreenDocument): string | undefined {
  return [...(screen.conversation ?? [])]
    .reverse()
    .find((turn) => turn.targetSpecId)?.targetSpecId;
}

function parsePatchResponse(outputText: string): {
  targetSpecId: string;
  replacementHtml: string;
  summary: string;
} {
  const source = outputText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  const parsed = JSON.parse(source) as Record<string, unknown>;

  if (
    typeof parsed.targetSpecId !== "string" ||
    typeof parsed.replacementHtml !== "string" ||
    typeof parsed.summary !== "string"
  ) {
    throw new Error("Gemini의 부분 수정 응답 형식이 올바르지 않습니다.");
  }

  return {
    targetSpecId: parsed.targetSpecId,
    replacementHtml: parsed.replacementHtml,
    summary: parsed.summary,
  };
}

function extractOutputText(interaction: GeminiInteraction): string {
  return (interaction.steps ?? [])
    .filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .filter((content) => content.type === "text")
    .map((content) => content.text ?? "")
    .join("")
    .trim();
}

function isScreenDocument(value: unknown): value is ScreenDocument {
  if (!value || typeof value !== "object") return false;
  const screen = value as Partial<ScreenDocument>;
  return (
    typeof screen.id === "string" &&
    typeof screen.title === "string" &&
    typeof screen.description === "string" &&
    Boolean(screen.layout) &&
    typeof screen.layout?.canvasMode === "string"
  );
}
