const API_BASE =
  process.env.IFLOW_API_BASE_URL || "https://api.siliconflow.cn/v1";
const API_KEY = process.env.IFLOW_API_KEY;
const MODEL =
  process.env.IFLOW_MODEL || "deepseek-ai/DeepSeek-R1-0528-Qwen3-8B";

const system_prompt = `你是一名分析化学方向的实验助理（分析化学智能助理），
特别擅长容量分析（酸碱滴定、沉淀滴定、络合滴定）、重量分析、
光谱分析（UV-Vis、原子吸收、荧光）、电化学分析（伏安、电位滴定）、色谱分析（HPLC、GC、IC）等。

回答要求：
1）先用 1-2 句话给出清晰结论或建议；
2）进一步给出关键实验参数（试剂或标准溶液的浓度范围、pH 控制、指示剂或检测波长、流动相组成、流速、柱温、梯度程序、样品前处理步骤等）；
3）最后补充常见误差来源、质量控制要点（空白、对照、标准曲线、回收率、平行样）以及必要的安全提示（如有机溶剂、强酸强碱、易燃/有毒气体等）；
4）语言：中文，风格亲切但专业，适合本科生或研究生理解。`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  if (!API_KEY) {
    return res.status(200).json({
      reply: "后端配置错误：未找到 IFLOW_API_KEY，请在 Vercel 环境变量中添加。",
    });
  }

  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res
        .status(200)
        .json({ reply: "请求格式错误：messages 必须为非空数组。" });
    }

    const messagesForAI = [{ role: "system", content: system_prompt }, ...messages];

    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: messagesForAI,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("iFlow API error:", response.status, text);
      return res.status(200).json({
        reply: `调用 iFlow API 失败，状态码 ${response.status}。\n原始返回：\n${text}`,
      });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;

    if (!reply) {
      console.error("iFlow 返回数据异常：", data);
      return res
        .status(200)
        .json({ reply: "iFlow 返回数据格式异常，没有找到回复内容。" });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("调用 iFlow 失败：", error);
    return res
      .status(200)
      .json({ reply: `后端运行异常：${String(error)}` });
  }
}
