import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "你好，我是分析化学智能助理，请问你现在在做哪一个实验或方法开发？",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (presetText) => {
    const content = (presetText ?? input).trim();
    if (!content) return;

    const newMessages = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(
        "/api/chat",
        { messages: newMessages },
        { headers: { "Content-Type": "application/json" } }
      );

      setMessages([
        ...newMessages,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch (err) {
      console.error(err);
      let msg = "出错了：无法联系后端。";
      if (err.response) {
        msg = `后端错误：${err.response.status}\n${JSON.stringify(
          err.response.data
        )}`;
      }
      setMessages([...newMessages, { role: "assistant", content: msg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="chat-wrapper"
      style={{ maxWidth: 960, margin: "32px auto", padding: "0 16px" }}
    >
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ marginBottom: 4 }}>分析化学智能助理</h2>
        <p style={{ color: "#555", fontSize: 14 }}>
          适用于滴定分析、光谱分析、色谱方法开发、样品前处理等问题。
          尽量写清楚样品种类、目标分析物、仪器类型、浓度和基体信息哦 😊
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <button
          className="quick-btn"
          onClick={() =>
            send(
              "帮我设计一个测定强酸溶液浓度的酸碱滴定方法：给出合适的滴定剂、指示剂选择、滴定剂浓度范围以及主要误差来源。"
            )
          }
        >
          酸碱滴定方法设计
        </button>
        <button
          className="quick-btn"
          onClick={() =>
            send(
              "我想用 HPLC 分析一混合样品（含弱酸性药物、弱碱性杂质），请从流动相组成、pH、梯度程序和检测波长几个方面给出初始条件建议。"
            )
          }
        >
          HPLC 条件优化
        </button>
        <button
          className="quick-btn"
          onClick={() =>
            send(
              "已知某分析方法的校准曲线斜率为 0.050 (A·L·mg⁻¹)，空白测定的标准偏差为 0.002 A，帮我说明如何计算检出限 (LOD) 和定量限 (LOQ)，并解释其物理意义。"
            )
          }
        >
          LOD / LOQ 计算
        </button>
      </div>

      <div
        style={{
          minHeight: 300,
          maxHeight: 420,
          overflowY: "auto",
          padding: 10,
          border: "1px solid #f0f0f0",
          borderRadius: 8,
          background: "#fbfcff",
          boxShadow: "0 8px 20px rgba(15, 23, 42, 0.03)",
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={"message " + (m.role === "user" ? "user" : "assistant")}
            style={{ margin: "10px 0" }}
          >
            <div style={{ fontSize: 12, color: "#888", marginBottom: 2 }}>
              {m.role === "user" ? "你" : "助理"}
            </div>
            <div
              style={{
                display: "inline-block",
                padding: 10,
                borderRadius: 8,
                background: m.role === "user" ? "#dfefff" : "#fff",
                maxWidth: "90%",
                whiteSpace: "pre-wrap",
                lineHeight: 1.6,
                fontSize: 14,
              }}
            >
              {m.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: "flex", marginTop: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
          placeholder="描述你的问题或输入实验条件（例如：0.1000 mol/L NaOH 滴定 25.00 mL HCl，指示剂为甲基橙）"
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 6,
            border: "1px solid #ccc",
            fontSize: 14,
          }}
        />
        <button
          onClick={() => send()}
          disabled={loading}
          style={{
            marginLeft: 8,
            padding: "10px 16px",
            borderRadius: 6,
            border: "none",
            background: loading ? "#ccc" : "#1677ff",
            color: "#fff",
            cursor: loading ? "default" : "pointer",
          }}
        >
          {loading ? "…" : "发送"}
        </button>
      </div>
    </div>
  );
}
