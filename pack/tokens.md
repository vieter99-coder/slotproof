# Literal slots / 变量完整性

Rule slotledger. This fictional UI accepts a plain {name} token, in ASCII braces, with an ASCII letter first and then letters, digits or underscores. Preserve the exact name, case and number of occurrences of each source token. Reject unbalanced, doubled, nested or full-width braces. Never silently normalize a full-width brace, even if the text looks similar in the editor.

占位符区分大小写。原文出现两次的变量不能丢一次。“｛工单｝”中的全角花括号不会触发替换。

This simple format has no literal braces and no ICU MessageFormat grammar. Use a dedicated parser for a different dialect.

RULE {"id":"slotledger","pattern":"[{]([A-Za-z][A-Za-z0-9_]*)[}]","reserved":"{}｛｝"}
