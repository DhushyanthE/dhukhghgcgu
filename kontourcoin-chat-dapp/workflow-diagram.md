# KontourCoin ChatGPT dApp Workflow Diagram

```
┌─────────────────┐                                  ┌─────────────────┐
│                 │                                  │                 │
│   User Wallet   │                                  │   KontourCoin   │
│                 │                                  │     (ERC20)     │
└────────┬────────┘                                  └────────┬────────┘
         │                                                    │
         │ 1. approve(ChatService, 5 KTC)                    │
         │ ─────────────────────────────────────────────────>│
         │                                                    │
         │ 2. requestChat("Explain blockchain...")           │
         │ ─────────────────────┐                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      │                            │
         │                      ▼                            │
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                             ChatService                                 │
│                                                                         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    │ 3. Emits ChatRequested event
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                        Off-chain Worker (Node.js)                       │
│                                                                         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    │ 4. Calls OpenAI API
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                               OpenAI API                                │
│                                                                         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    │ 5. Returns AI response
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                        Off-chain Worker (Node.js)                       │
│                                                                         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    │ 6. fulfillChat(0, "Blockchain is...")
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                             ChatService                                 │
│                                                                         │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    │ 7. Emits ChatFulfilled event
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│                          Frontend (React App)                           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Detailed Workflow Steps

1. **Token Approval**
   - User approves the ChatService contract to spend their KTC tokens
   - Function: `KontourCoin.approve(ChatService, 5 KTC)`

2. **Chat Request**
   - User submits a prompt to the ChatService contract
   - Function: `ChatService.requestChat("Explain blockchain...")`
   - Internally calls: `KontourCoin.transferFrom(user, ChatService, 5 KTC)`
   - Emits: `ChatRequested(0, user, "Explain blockchain...")`

3. **Event Detection**
   - Off-chain worker listens for ChatRequested events
   - Worker extracts the request ID, user address, and prompt

4. **AI Processing**
   - Worker calls OpenAI API with the prompt
   - API parameters: `model: "gpt-3.5-turbo", messages: [{role: "user", content: prompt}]`

5. **Response Generation**
   - OpenAI processes the prompt and generates a response
   - Response is returned to the worker

6. **Response Fulfillment**
   - Worker submits the AI response back to the blockchain
   - Function: `ChatService.fulfillChat(0, "Blockchain is...")`

7. **Event Emission**
   - ChatService contract emits a ChatFulfilled event
   - Emits: `ChatFulfilled(0, "Blockchain is...")`

8. **Frontend Update**
   - React frontend listens for ChatFulfilled events
   - When detected, it updates the UI to display the AI response
   - The chat history is updated with the new response