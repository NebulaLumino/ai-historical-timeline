import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

export async function POST(req: NextRequest) {
  try {
    const { figure, era } = await req.json();

    if (!figure?.trim() && !era?.trim()) {
      return NextResponse.json({ error: "Please provide a historical figure or era." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured." }, { status: 500 });
    }

    const client = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const context: ChatCompletionMessageParam[] = [
      { role: "system", content: `You are an expert historian specializing in biographical research and historical timeline construction. Generate detailed, well-structured, historically accurate biographical timelines and assessments. Format your response with clear headings and sections. Use markdown formatting including ## for section headers, ** for bold key terms, and chronological bullet points for events. Always ground your response in verifiable historical scholarship while noting where scholarly debate exists.` },
      { role: "user", content: `Generate a detailed biographical timeline and analysis for the historical figure or period described below.\n\nFigure/Name: ${figure || "(not specified)"}\nEra/Time Period: ${era || "(not specified)"}\n\nPlease include:\n1. **Overview & Historical Significance** — A brief biography and why this figure/period matters in history.\n2. **Chronological Timeline** — Key events in chronological order with dates where known.\n3. **Key Relationships & Contemporaries** — Important people connected to this figure or active during this period.\n4. **Historical Context** — The broader political, social, and cultural environment.\n5. **Legacy Assessment** — How this figure/period is remembered, debated, and its lasting impact.\n6. **Scholarly Perspectives** — Key historians' views or major scholarly debates about this figure/period.\n\nFormat with clear ## section headers and bullet points for events.` },
    ];

    const model = "deepseek-chat";

    const response = await client.chat.completions.create({
      model,
      messages: context,
    });

    const output = response.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("Generate error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
