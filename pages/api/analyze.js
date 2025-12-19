import OpenAI from "openai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      kWp: "-",
      savings: "-",
      payback: "-",
      explanation:
        "AI service is not configured yet. Please check API key configuration.",
    });
  }

  const openai = new OpenAI({ apiKey });

  const { businessType, monthlyBill, operatingHours, location } = req.body;

  const tariff = 0.12;
  const solarProduction = 4;
  const systemCostPerKWp = 1000;

  const monthlyUsageKWh = monthlyBill / tariff;
  const dailyUsage = monthlyUsageKWh / 30;
  const recommendedKWp = Math.max(
    1,
    Number((dailyUsage / solarProduction).toFixed(1))
  );

  const monthlySavings = Math.round(
    recommendedKWp * solarProduction * 30 * tariff
  );

  const systemCost = recommendedKWp * systemCostPerKWp;
  const paybackYears = (systemCost / (monthlySavings * 12)).toFixed(1);

  let explanation =
    "Based on your electricity usage and operating hours, installing a rooftop solar system could help reduce operational costs and improve long-term sustainability. This estimation uses average solar production assumptions and standard electricity tariffs.";

  try {
    const completion = await Promise.race([
      openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: `
You are ZENA, an AI Energy Advisor for MSMEs.

Business type: ${businessType}
Location: ${location}
Monthly electricity bill: $${monthlyBill}
Operating hours: ${operatingHours}

Explain the solar recommendation in simple, non-technical English.
Focus on education, not sales.
Mention assumptions clearly.
`,
          },
        ],
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("AI timeout")), 8000)
      ),
    ]);

    explanation = completion.choices[0].message.content;
  } catch (error) {
    console.log("AI fallback used:", error.message);
  }

  res.status(200).json({
    kWp: recommendedKWp,
    savings: monthlySavings,
    payback: paybackYears,
    explanation,
  });
}
