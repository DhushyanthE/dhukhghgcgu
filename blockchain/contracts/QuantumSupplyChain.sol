// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title QuantumSupplyChain
 * @dev Supply chain contract with quantum-resistant verification
 */
contract QuantumSupplyChain is Ownable {
  struct Event { 
    uint256 timestamp; 
    string location; 
    bytes sig;
    bool quantumVerified;
  }
  
  mapping(bytes32 => Event[]) public shipments;
  
  // Oracles
  address public classicalOracle;
  address public quantumOracle;
  
  // Events
  event ShipmentRecorded(bytes32 indexed shipmentId, string location, bool quantumVerified);
  event OracleUpdated(string oracleType, address indexed oldOracle, address indexed newOracle);
  
  constructor(address _classicalOracle, address _quantumOracle, address initialOwner) Ownable(initialOwner) {
    classicalOracle = _classicalOracle;
    quantumOracle = _quantumOracle;
  }
  
  /**
   * @dev Record a shipment event with classical verification
   * @param shipmentId Unique identifier for the shipment
   * @param location Location of the shipment
   * @param sig Signature of the event
   */
  function recordClassical(
    bytes32 shipmentId,
    string calldata location,
    bytes calldata sig
  ) external {
    require(msg.sender == classicalOracle, "Not classical oracle");
    shipments[shipmentId].push(Event(block.timestamp, location, sig, false));
    emit ShipmentRecorded(shipmentId, location, false);
  }
  
  /**
   * @dev Record a shipment event with quantum verification
   * @param shipmentId Unique identifier for the shipment
   * @param location Location of the shipment
   * @param sig Quantum-resistant signature of the event
   */
  function recordQuantum(
    bytes32 shipmentId,
    string calldata location,
    bytes calldata sig
  ) external {
    require(msg.sender == quantumOracle, "Not quantum oracle");
    shipments[shipmentId].push(Event(block.timestamp, location, sig, true));
    emit ShipmentRecorded(shipmentId, location, true);
  }
  
  /**
   * @dev Update the classical oracle address
   * @param newOracle New oracle address
   */
  function setClassicalOracle(address newOracle) external onlyOwner {
    require(newOracle != address(0), "New oracle cannot be zero address");
    address oldOracle = classicalOracle;
    classicalOracle = newOracle;
    emit OracleUpdated("classical", oldOracle, newOracle);
  }
  
  /**
   * @dev Update the quantum oracle address
   * @param newOracle New oracle address
   */
  function setQuantumOracle(address newOracle) external onlyOwner {
    require(newOracle != address(0), "New oracle cannot be zero address");
    address oldOracle = quantumOracle;
    quantumOracle = newOracle;
    emit OracleUpdated("quantum", oldOracle, newOracle);
  }
  
  /**
   * @dev Get all events for a shipment
   * @param shipmentId Unique identifier for the shipment
   * @return Array of shipment events
   */
  function getShipmentEvents(bytes32 shipmentId) external view returns (Event[] memory) {
    return shipments[shipmentId];
  }
}

