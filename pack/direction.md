# Direction in a handoff notification / 交接通知的方向

Rule relaydirection. In a work queue, a ticket changes hands. English source "{sender} assigned {ticket} to {recipient}." means that the sender initiated a transfer to the recipient. In Simplified Chinese, the two layouts below express that same direction. The second starts with the recipient. A change in placeholder order alone is not a failure.

Approved target 1: {sender} 将 {ticket} 转给了 {recipient}。
Approved target 2: {recipient} 收到了 {sender} 转来的 {ticket}。

For these two exact frames, bind each slot to its grammatical role. A mismatch blocks delivery. Other wording needs a bilingual human, even when every placeholder survives. Do not infer direction from token order outside a recognized frame.

例子：林岚把工单交给周宁，改写成“周宁收到了林岚转来的工单”也正确。把人名互换则改变了交接方向。

RULE {"id":"relaydirection","source":"{sender} assigned {ticket} to {recipient}.","approved":["{sender} 将 {ticket} 转给了 {recipient}。","{recipient} 收到了 {sender} 转来的 {ticket}。"]}
