# DreamWeave 解梦

将梦境叙述转换为结构化、非宿命论的心理解释 Agent Skill。

Turn a dream narrative into a structured, non-fatalistic psychological interpretation — an Agent Skill for Claude, Perplexity Computer, and any agent runtime that supports the [Agent Skills](https://agentskills.io) spec.

## 这是什么 / What it does

DreamWeave 把梦境当作情绪、记忆、现实压力和个人联想的重组来分析，**不做吉凶预言，不做精神疾病诊断**。给定一段梦境描述，它会输出：

- 规范化的情节链（起点 → 目标 → 阻碍 → 应对 → 发现 → 结局 → 未满足需求）
- 带置信度标注的情绪曲线
- 关键元素/符号表（区分梦中功能与理论含义）
- 1-3 个最受情节支持的核心冲突
- **至少 2 个竞争性解释假设**，每个都带证据、反证、置信度、验证问题
- 生理/环境替代解释（饥饿、疲惫、近期记忆拼接等）
- 3-5 个能提高解释精度的追问
- 1-3 条轻量、非诊疗化的反思行动

支持 14 种可插拔分析框架（叙事结构、情绪曲线、连续性假说、生理信号、认知脚本、威胁模拟、心理动力学、荣格取向、格式塔、IFS、依恋理论、组织系统映射、传统文化视角等），以及重复梦境的纵向追踪（简化版 Hall–Van de Castle 编码 + 置信度回流）。

DreamWeave treats dreams as a reorganization of emotion, memory, waking-life stress, and personal association — **never as fortune-telling, and never as a clinical diagnosis.** Given a dream narrative, it produces a normalized story arc, an emotional curve, a symbol table, 1–3 core conflicts, at least two competing interpretation hypotheses (each with evidence, counter-evidence, confidence level, and a validation question), physiological/environmental alternative explanations, high-information clarifying questions, and light, non-clinical reflection actions.

It ships with 14 pluggable interpretation frameworks (narrative structure, emotional arc, continuity hypothesis, somatic signals, cognitive script, threat simulation, psychodynamic, Jungian, Gestalt, IFS-informed, attachment-informed, system-dynamics/org mapping, and an optional, clearly-isolated traditional/cultural lens), plus longitudinal tracking for recurring dreams (simplified Hall–Van de Castle coding + belief-update rules).

## 为什么不一样 / Why it's different from a generic "dream dictionary" prompt

大多数解梦工具本质是"符号词典查表"：梦见蛇 = 危险，梦见水 = 财运——这类固定映射忽略了梦者的个人联想，容易滑向确定性断言。DreamWeave 的设计原则正相反：

1. **情绪与情节优先于符号** —— 先建立情节链和情绪曲线，再谈符号含义；同一元素对不同人意义不同。
2. **区分 observation / pattern / hypothesis** —— 每个结论标注其证据层级，绝不把推断包装成事实。
3. **强制多解性** —— 至少两个竞争性假设，置信度分层，缺乏个人联想支持的通用象征解释置信度上限为 low。
4. **强制生理替代解释检查** —— 梦境结局出现饥饿/疲惫时，必须同时给出心理假设和生理解释，不能只选一个。
5. **传统文化视角默认关闭且严格隔离** —— 仅用户明确要求时启用，与心理分析分区展示，不做吉凶预测。
6. **内置安全升级规则** —— 反复噩梦、创伤关联、自伤/伤人风险等场景会触发温和的专业转介建议，而非继续做象征分析。

Most "dream interpretation" prompts are really symbol-dictionary lookups (snake = danger, water = fortune) that ignore the dreamer's personal associations and drift into false certainty. DreamWeave inverts that: emotion and plot come before symbols; every claim is tagged as observation, pattern, or hypothesis; at least two competing hypotheses are required with explicit confidence tiers; physiological alternative explanations are mandatory whenever a dream ends in hunger/exhaustion; traditional/cultural readings are off by default and strictly walled off from psychological analysis when enabled; and built-in safety-escalation rules route recurring nightmares or trauma-linked dreams toward gentle professional-referral language instead of more symbolism.

## 安装 / Installation

将 `dreamweave/` 目录（含 `SKILL.md` 和 `references/`）放入你的 Agent Skills 目录，或直接把整个仓库克隆/下载后指向该目录。

Drop the `dreamweave/` directory (containing `SKILL.md` and `references/`) into your Agent Skills folder, or clone this repo and point your agent runtime at it.

```bash
git clone https://github.com/Ficere/dreamweave.git
# 复制到你的 skills 目录，例如：
cp -r dreamweave ~/.claude/skills/dreamweave
```

在支持 [agentskills.io](https://agentskills.io) 规范的平台（Claude、Perplexity Computer 等）中，skill 会在你描述梦境并要求解梦时自动被发现和加载。

On any platform that supports the [agentskills.io](https://agentskills.io) spec (Claude, Perplexity Computer, etc.), the skill will be auto-discovered when you describe a dream and ask for an interpretation.

## 目录结构 / Structure

```
dreamweave/
├── SKILL.md                          # 核心规则、流程、安全边界
└── references/
    ├── frameworks.md                 # 14 种解释框架的定义、触发条件、置信度上限
    ├── output-templates.md           # Markdown 模板 + 完整 JSON schema + 示例
    └── longitudinal-tracking.md      # 重复梦判定、量化编码、置信度回流规则
```

## 使用示例 / Example usage

```
用户：昨晚我梦见坐大巴车，拖鞋丢了，穿过一个有很多狗的庄园去找，
      回来时大家已经吃完饭，我饿着肚子出发了。帮我解梦。
```

DreamWeave 会输出：核心解读（1句话主题）→ 梦境结构表 → 关键元素表 → 核心冲突（如"自我照护 vs 任务闭环"）→ 至少两个带证据和置信度的解释假设 → 替代解释（如"睡前真实饥饿被整合进梦境"）→ 3-5个追问 → 1-3条反思行动。

## 校验 / Validation

本仓库已通过 [agentskills CLI](https://agentskills.io) 校验：

```bash
agentskills validate dreamweave/
```

## 安全边界 / Safety boundaries

DreamWeave 不诊断精神疾病，不预测死亡/疾病/怀孕/财富等确定性未来事件，不使用恐吓式语言，不鼓励依据单个梦境做重大人生决策。当检测到反复噩梦、创伤关联或自伤/伤人风险信号时，会建议寻求专业心理支持而非继续解梦。

DreamWeave does not diagnose mental illness, does not predict death/illness/pregnancy/fortune as deterministic future events, avoids fear-based language, and does not encourage major life decisions based on a single dream. When recurring nightmares, trauma linkage, or self-harm/harm-to-others risk signals are detected, it recommends professional support instead of continuing symbolic analysis.

## License

MIT
