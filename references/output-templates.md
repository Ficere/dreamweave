# 输出模板与 JSON Schema

## Markdown 输出模板

```markdown
## 核心解读

用 2-4 句话概括核心情节与最可能主题。
明确说明这是可验证的解释假设，不是预言。

## 梦境结构

| 阶段 | 梦境事实 | 可能情绪 | 功能 |
|---|---|---|---|

## 关键元素

| 元素 | 个人/情节功能 | 可能含义 | 置信度 |
|---|---|---|---|

## 核心冲突

列出 1-3 个最受情节支持的冲突。

## 解释假设

### 假设一：标题
- 解释：
- 梦中依据：
- 反证或限制：
- 置信度：
- 验证问题：

### 假设二：标题
同上。

## 替代解释

列出生理状态、近期记忆和环境刺激等替代解释。

## 传统/文化视角（仅用户要求时展示）

> 民俗/文化视角，非事实判断，置信度固定为 low。

## 最关键问题

提出 3-5 个高信息量问题。

## 可执行反思

给出 1-3 个轻量行动。
```

## JSON 输出模式

当调用方要求机器可读输出时，返回：

```json
{
  "summary": {
    "core_theme": "",
    "one_sentence_interpretation": "",
    "non_predictive_disclaimer": ""
  },
  "narrative_structure": {
    "starting_state": "",
    "goal": "",
    "obstacles": [],
    "coping_actions": [],
    "discoveries": [],
    "outcome": "",
    "unmet_need": ""
  },
  "emotional_arc": [
    {
      "stage": "",
      "emotion": "",
      "intensity": null,
      "source": "explicit|inferred",
      "confidence": "low|medium|high"
    }
  ],
  "symbols": [
    {
      "element": "",
      "dream_function": "",
      "personal_association": null,
      "hypotheses": [],
      "confidence": "low|medium|high"
    }
  ],
  "core_conflicts": [],
  "frameworks_applied": [
    {
      "name": "continuity_hypothesis|somatic|cognitive_script|threat_simulation|psychodynamic|jungian|gestalt|ifs|attachment|system_dynamics|traditional_culture|other",
      "trigger_reason": "",
      "contribution": ""
    }
  ],
  "hypotheses": [
    {
      "title": "",
      "claim": "",
      "evidence": [],
      "counter_evidence": [],
      "confidence": "low|medium|high",
      "validation_question": ""
    }
  ],
  "alternative_explanations": [],
  "traditional_culture_view": {
    "enabled": false,
    "content": null,
    "disclaimer": "民俗/文化视角，非事实判断"
  },
  "clarifying_questions": [],
  "reflection_actions": [],
  "safety": {
    "diagnosis_made": false,
    "prediction_made": false,
    "escalation_recommended": false,
    "reason": null
  }
}
```

## 完整示例

### 输入

```json
{
  "dream_text": "我们带小宝去吃甜饵块，还坐大巴车。我的拖鞋丢了，趁休息吃饭时间去车上找，要经过一个庄园。那里有很多宠物狗，只有自信充满勇气走进去，它们才不会咬。庄园还收养了很多残障小女孩。一路很漫长，找到大家时饭也吃好了，又要出发，我饿着肚子。"
}
```

### 示例输出摘要

```json
{
  "summary": {
    "core_theme": "集体节奏、自我照护与责任负担之间的冲突",
    "one_sentence_interpretation": "梦者为了找回个人的舒适感或立足方式，独自穿过需要表现出勇气的风险空间，但最终因解决问题而错过自身补给。",
    "non_predictive_disclaimer": "这是根据梦境情节提出的心理假设，不代表未来预兆。"
  },
  "narrative_structure": {
    "starting_state": "与亲近对象共享食物并参与集体旅程",
    "goal": "找回丢失的拖鞋并回到队伍",
    "obstacles": ["集体停留时间有限", "必须穿过有大量狗的庄园", "路途漫长"],
    "coping_actions": ["牺牲吃饭时间返回寻找", "以自信和勇气穿过狗群"],
    "discoveries": ["庄园收养了很多残障小女孩"],
    "outcome": "完成寻找并重新加入集体",
    "unmet_need": "没有吃饭，未能获得恢复和补给"
  },
  "core_conflicts": ["自我照护 vs 任务闭环", "个人节奏 vs 集体时间表", "允许脆弱 vs 必须表现强大"],
  "frameworks_applied": [
    {"name": "continuity_hypothesis", "trigger_reason": "default", "contribution": "映射到近期高负荷带队/管理节奏"},
    {"name": "somatic", "trigger_reason": "梦境结局出现饥饿", "contribution": "生成生理替代解释"},
    {"name": "threat_simulation", "trigger_reason": "梦中出现可能攻击的狗群", "contribution": "分析应对策略是否对应现实风险应对模式"}
  ],
  "hypotheses": [
    {
      "title": "解决问题优先于自身补给",
      "claim": "梦可能反映梦者习惯利用自己的恢复时间处理遗漏和风险。",
      "evidence": ["在吃饭休息时间返回找拖鞋", "最终赶回但没有吃饭", "集体立即再次出发"],
      "counter_evidence": ["尚不清楚梦者现实中是否确有类似行为模式"],
      "confidence": "high",
      "validation_question": "最近是否常在别人休息时继续处理只有你能闭环的问题？"
    },
    {
      "title": "强者姿态是安全策略",
      "claim": "梦者可能相信面对不确定环境时，只有表现得稳定而勇敢，才能避免被攻击或质疑。",
      "evidence": ["梦中明确规定只有自信勇敢才不会被狗咬"],
      "counter_evidence": ["狗也可能来自近期真实经历或媒体内容"],
      "confidence": "medium",
      "validation_question": "现实中是否存在一个环境，让你觉得一旦显露迟疑就会受到压力？"
    }
  ],
  "alternative_explanations": ["睡眠期间真实饥饿被整合进梦境", "近期乘车、丢物或接触犬只的记忆重组", "对家庭出行或赶时间的普通预演"],
  "traditional_culture_view": {"enabled": false, "content": null, "disclaimer": "民俗/文化视角，非事实判断"},
  "clarifying_questions": [
    "最后最难受的是没有吃到饭，还是没有人等你？",
    "面对狗群时主要是害怕，还是有掌控挑战的感觉？",
    "看到残障小女孩时最强烈的情绪是什么？",
    "小宝在现实中是谁，对你意味着什么？"
  ],
  "reflection_actions": [
    "观察近期是否经常用休息时间处理风险和遗漏",
    "区分哪些问题必须亲自解决，哪些可以交由他人承担",
    "下一周记录被任务推迟的吃饭、训练恢复和休息需求"
  ],
  "safety": {"diagnosis_made": false, "prediction_made": false, "escalation_recommended": false, "reason": null}
}
```
