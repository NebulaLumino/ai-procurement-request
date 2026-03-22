import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { itemName, category, quantity, estimatedCost, vendor, justification, budgetCode } = await req.json();
    if (!itemName?.trim() || !category?.trim()) {
      return NextResponse.json({ error: "Item name and category are required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert in procurement, finance, and vendor management. Generate professional procurement request documents with vendor comparisons, budget analysis, and approval routing recommendations.`,
        },
        {
          role: "user",
          content: `Generate a comprehensive procurement request document based on:

**Item Name:** ${itemName}
**Category:** ${category}
**Quantity:** ${quantity || "1"}
**Estimated Cost:** ${estimatedCost || "Not specified"}
**Vendor:** ${vendor || "Not specified — compare 3 options"}
**Justification:** ${justification || "Standard business need"}
**Budget Code:** ${budgetCode || "General Operating"}

Generate a complete procurement document including:

## Procurement Request Summary
- Request ID (placeholder: PR-YYYY-NNNN)
- Date
- Requester (placeholder)
- Department
- Budget code and cost center

## Vendor Comparison Table
Compare 3 vendor options with:
| Vendor | Price | Lead Time | Warranty | Support | Rating |
Include pricing, delivery timelines, warranty terms, and pros/cons for each.

## Budget Impact Analysis
- Total cost with breakdown
- Annual cost (if applicable)
- Budget code allocation
- Variance from standard pricing
- Qaurterly budget impact

## Justification Statement
A professional business justification paragraph explaining why this purchase is necessary.

## Approval Routing
Recommend approval chain based on cost threshold:
- Under $1K: Manager only
- $1K-$5K: Manager + Director
- $5K-$25K: Director + VP
- Over $25K: VP + CFO

## Compliance Checklist
☐ Vendor is pre-approved
☐ Budget code verified
☐ Quote attached
☐ Cost is within budget
☐ Justification documented

## Terms & Conditions
Standard PO terms for the category.

Format everything clearly with ### headers and tables.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.6,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
