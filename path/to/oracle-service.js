import { ethers } from "ethers";
import * as fs from "fs";

async function pushEvent(shipmentId, location, privKey) {
  try {
    const wallet = new ethers.Wallet(privKey);
    const sig = await wallet.signMessage(location);
    const sc = new ethers.Contract(
      "ACTUAL_SUPPLY_CHAIN_ADDRESS",
      JSON.parse(fs.readFileSync("artifacts/SupplyChain.json")).abi,
      wallet
    );
    await sc.record(shipmentId, location, sig);
    console.log('Event pushed successfully');
  } catch (error) {
    console.error('Failed to push event:', error);
  }
}