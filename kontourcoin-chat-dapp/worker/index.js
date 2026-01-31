require("dotenv").config();
const { ethers } = require("ethers");
const OpenAI = require("openai");
const axios = require("axios");

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const wallet   = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const chatAbi  = [
  "event ChatRequested(uint256 indexed id, address indexed user, string prompt)",
  "function fulfillChat(uint256 id, string calldata answer) external"
];

const chatSvc = new ethers.Contract(process.env.CHAT_ADDRESS, chatAbi, wallet);
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Quantum API endpoints
const QUANTUM_API_BASE = process.env.QUANTUM_API_URL || "http://localhost:5000/api";
const QRNG_ENDPOINT = `${QUANTUM_API_BASE}/qrng/seed`;
const QSC_ENDPOINT = `${QUANTUM_API_BASE}/qsc/classify`;

/**
 * Get a quantum random seed from the QRNG service
 */
async function getQuantumSeed(bits = 32) {
  try {
    const response = await axios.get(`${QRNG_ENDPOINT}?bits=${bits}`);
    return response.data.seed;
  } catch (error) {
    console.error("Error getting quantum seed:", error.message);
    // Fallback to pseudo-random if quantum service fails
    return Math.floor(Math.random() * 2**bits);
  }
}

/**
 * Check if a prompt is safe using the Quantum Safety Classifier
 */
async function checkPromptSafety(prompt) {
  try {
    const response = await axios.post(QSC_ENDPOINT, {
      text: prompt,
      threshold: 0.6
    });
    return response.data;
  } catch (error) {
    console.error("Error checking prompt safety:", error.message);
    // Fallback to basic keyword check if service fails
    const unsafeKeywords = ['hack', 'exploit', 'illegal', 'bomb', 'kill'];
    const containsUnsafe = unsafeKeywords.some(keyword => 
      prompt.toLowerCase().includes(keyword)
    );
    return {
      is_unsafe: containsUnsafe,
      unsafe_probability: containsUnsafe ? 1.0 : 0.0,
      keyword_detected: containsUnsafe,
      error: error.message
    };
  }
}

// Listen for new requests
chatSvc.on("ChatRequested", async (id, user, prompt) => {
  console.log(`New request #${id} from ${user}:`, prompt);
  try {
    // 1) Get quantum random seed for this session
    const quantumSeed = await getQuantumSeed(64);
    console.log(`Using quantum seed for request #${id}: ${quantumSeed}`);
    
    // 2) Check prompt safety with quantum classifier
    const safetyCheck = await checkPromptSafety(prompt);
    console.log(`Safety check for request #${id}:`, safetyCheck);
    
    let answer;
    
    if (safetyCheck.is_unsafe) {
      // Handle unsafe prompt
      answer = "I'm sorry, but I cannot respond to this prompt as it appears to contain unsafe or prohibited content. Please submit a different question that complies with our usage policies.";
      console.log(`Request #${id} flagged as unsafe (probability: ${safetyCheck.unsafe_probability})`);
    } else {
      // 3) Call OpenAI with quantum seed in system message
      const resp = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { 
            role: "system", 
            content: `You are a helpful assistant powered by KontourCoin. This conversation is secured with quantum entropy (seed: ${quantumSeed}).` 
          },
          { role: "user", content: prompt }
        ],
        temperature: (quantumSeed % 100) / 100, // Use quantum randomness to influence temperature
        max_tokens: 1024
      });
      answer = resp.choices[0].message.content.trim();
      console.log(`Answering #${id} with quantum-enhanced response`);
    }

    // 4) Fulfill on-chain
    const tx = await chatSvc.fulfillChat(id, answer, { gasLimit: 200000 });
    await tx.wait();
    console.log(`Fulfilled #${id} in tx ${tx.hash}`);
  } catch (err) {
    console.error("Error handling request:", err);
    
    // Try to fulfill with error message if possible
    try {
      const errorAnswer = "I apologize, but an error occurred while processing your request. Please try again later.";
      const tx = await chatSvc.fulfillChat(id, errorAnswer, { gasLimit: 200000 });
      await tx.wait();
      console.log(`Fulfilled #${id} with error message in tx ${tx.hash}`);
    } catch (fulfillErr) {
      console.error("Failed to fulfill with error message:", fulfillErr);
    }
  }
});

console.log("Worker listening for ChatRequested…");