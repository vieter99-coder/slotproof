# Branch inventory / 消息分支

Rule branchmatrix. The fictional application selects .one or .other before looking at the locale. Both keys must therefore exist for this particular notification, even when a language uses the same wording for both. Treat a missing, empty or unexpected key as a blocking schema change. Count tokens separately in each key. Never pool slots across branches.

这套应用先按工单数量选择消息分支，再加载中文文案。两个分支可以使用相同中文，但必须分别提供。这是应用的约定，不是中文的语法要求。

RULE {"id":"branchmatrix","keys":["handoff","queue.one","queue.other","reminder"]}
