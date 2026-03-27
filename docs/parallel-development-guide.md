# Parallel Development with Agents

**Core Principle:** Independent tasks → Parallel agents in SINGLE message. Dependent tasks → Sequential execution.

---

## 1. Codebase Exploration (Explore Agents)

When you need to understand multiple areas of the codebase, launch 2-3 Explore agents in parallel.

### ✅ CORRECT - Parallel exploration (single message)

Send single message with 3 Task calls:
```
- Task(Explore, "Find manifest validation patterns in src/validation/")
- Task(Explore, "Search for OpenAPI generation examples")
- Task(Explore, "Check capability binding in src/capabilities/")
```

### ❌ WRONG - Sequential exploration (slow)

```
Task(Explore, "Find validation patterns")
[wait for result...]
Then in new message: Task(Explore, "Search OpenAPI")
[wait for result...]
Then in new message: Task(Explore, "Check capabilities")
```

### Guidelines

- Launch 1-3 agents in parallel (single message, multiple Task tool calls)
- Each agent focuses on a specific area
- Use for discovery, pattern finding, architecture understanding
- Maximum 3 agents (quality over quantity)

---

## 2. Independent Implementation Tasks

When features have no shared state or dependencies, parallelize them.

### ✅ CORRECT - Parallel implementation

Single message with multiple Task calls:
```
- Task(general-purpose, "Create OpenAPI base schema generator in src/generators/schemas.ts")
- Task(general-purpose, "Create CRUD pattern generator in src/generators/crud.ts")
- Task(general-purpose, "Create lifecycle pattern in src/generators/lifecycle.ts")
```

Each writes to different files, no dependencies → safe to parallelize.

### ❌ WRONG - False dependency

```
Task(general-purpose, "Build schema generator")
[wait...]
Task(general-purpose, "Now use that schema generator in CRUD")
```

**Key insight:** If task B truly needs A's output → must be sequential. But often tasks are MORE independent than they appear.

---

## 3. Planning & Design

Use Plan agents for architectural design (1-2 max).

### ✅ Launch single Plan agent

```
Task(Plan, "Design OpenAPI generator architecture with pattern engine,
            considering manifest schema, governance patterns, and extensibility")
```

### Only launch 2 Plan agents when:

- Comparing fundamentally different architectural approaches
- Evaluating trade-offs between competing designs
- Otherwise use 1 Plan agent with comprehensive context

---

## 4. When NOT to Parallelize

**Do NOT parallelize when:**

❌ **Shared state:** Both tasks edit the same file
❌ **Dependencies:** Task B needs Task A's output
❌ **Coordination:** Both touch same data structure
❌ **TDD steps:** write test → run → implement → run (inherently sequential)

### Example of true dependency

```
// ❌ Cannot parallelize - step 2 needs step 1's output
1. Task: Generate entity schema definition
2. Task: Write tests that import that schema

Must be sequential: Generate schema → then write tests
```

---

## 5. Real-World Examples

### Scenario A: "Build OpenAPI generator"

✅ **CORRECT approach:**

```
Step 1: Explore in parallel (single message, 3 agents)
  - Agent 1: Find manifest structure
  - Agent 2: Search for existing generation patterns
  - Agent 3: Check OpenAPI libraries available

Step 2: Plan (1 agent)
  - Design generator architecture based on exploration

Step 3: Implement in parallel (single message, 3-4 agents)
  - Agent 1: Base schemas (BaseEntity, AuditableEntity)
  - Agent 2: CRUD pattern generator
  - Agent 3: Lifecycle pattern generator
  - Agent 4: Capability pattern generator
```

### Scenario B: "Add new validator check"

❌ **Don't parallelize** (small, focused task):

```
Single agent implements:
1. Write test
2. Run test (fails)
3. Implement validator
4. Run test (passes)
5. Commit
```

### Scenario C: "Create 7 example manifests"

✅ **CORRECT - highly parallelizable:**

```
Single message with 7 Task calls:
- Task(general-purpose, "Create Incident.json manifest")
- Task(general-purpose, "Create Location.json manifest")
- Task(general-purpose, "Create Responder.json manifest")
- Task(general-purpose, "Create Resource.json manifest")
- Task(general-purpose, "Create Team.json manifest")
- Task(general-purpose, "Create Alert.json manifest")
- Task(general-purpose, "Create Report.json manifest")
```

Each manifest is independent → maximum parallelism.

---

## 6. Syntax Reminder

To launch parallel agents, use **single message with multiple Task tool calls**.

### Message structure

```
Text: "I'm launching 3 Explore agents in parallel"

Tool calls:
  - Task(subagent_type="Explore", description="...", prompt="...")
  - Task(subagent_type="Explore", description="...", prompt="...")
  - Task(subagent_type="Explore", description="...", prompt="...")
```

**NOT** multiple messages with one Task call each.

---

## 7. Decision Tree

```
Is the work exploratory (searching, understanding)?
  → YES: Use 1-3 Explore agents in parallel
  → NO: Continue...

Is this a design/planning task?
  → YES: Use 1 Plan agent (2 if comparing approaches)
  → NO: Continue...

Are there 2+ independent implementation tasks?
  → YES: Use multiple general-purpose agents in parallel
  → NO: Use single agent for sequential work
```

---

## 8. Performance Impact

**Sequential (slow):**
- 3 tasks × 2 min each = 6 minutes total

**Parallel (fast):**
- 3 tasks in parallel = 2 minutes total (3x speedup)

**Always prefer parallel when tasks are independent.**

---

## Quick Reference

| Scenario | Agent Type | Count | Parallel? |
|----------|-----------|-------|-----------|
| Exploring codebase | Explore | 1-3 | ✅ Yes |
| Planning architecture | Plan | 1-2 | ⚠️ Rarely |
| Independent features | general-purpose | 2+ | ✅ Yes |
| TDD workflow | general-purpose | 1 | ❌ No |
| Dependent tasks | general-purpose | 1 | ❌ No |
| Small focused task | general-purpose | 1 | ❌ No |

---

## Common Mistakes

❌ **Launching agents sequentially when they could be parallel**
```
Message 1: Task(Explore, "Find X")
[wait...]
Message 2: Task(Explore, "Find Y")
[wait...]
Message 3: Task(Explore, "Find Z")
```

✅ **Launch all at once in single message**
```
Message 1:
  - Task(Explore, "Find X")
  - Task(Explore, "Find Y")
  - Task(Explore, "Find Z")
```

❌ **Assuming false dependencies**
```
"I need to explore patterns before I can explore examples"
[Actually, both can happen in parallel]
```

✅ **Recognize true independence**
```
"Both explorations can happen simultaneously"
[Launch both agents in parallel]
```

---

## Best Practices

1. **Default to parallel** when tasks are independent
2. **Single message** for parallel agents (not multiple messages)
3. **Maximum 3 agents** for exploration (quality over quantity)
4. **Check for true dependencies** before parallelizing
5. **Use decision tree** when unsure

---

## See Also

- [CLAUDE.md](../CLAUDE.md) - Core behavior rules
- [docs/ARCHITECTURE.md](ARCHITECTURE.md) - Platform architecture
