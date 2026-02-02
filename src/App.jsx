import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";

const SEPOLIA_CHAIN_ID = 11155111n;

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [message, setMessage] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [wrongNetwork, setWrongNetwork] = useState(false);
  const [error, setError] = useState("");

  // Connect Wallet
  async function connectWallet() {
    try {
      if (!window.ethereum) {
        alert("MetaMask not detected");
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();

      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        setWrongNetwork(true);
        return;
      } else {
        setWrongNetwork(false);
      }

      const signer = await provider.getSigner();
      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      setAccount(accounts[0]);
      setContract(contractInstance);
    } catch (err) {
      console.error(err);
      setError("Failed to connect wallet");
    }
  }

  // Load message from blockchain
  const loadMessage = useCallback(async () => {
    if (!contract) return;
    try {
      const msg = await contract.message();
      setMessage(msg);
    } catch (err) {
      console.error(err);
      setError("Failed to load message");
    }
  }, [contract]);

  // Update message on blockchain
  async function updateMessage() {
    if (!contract || !newMessage) return;

    try {
      setLoading(true);
      setError("");

      const tx = await contract.setMessage(newMessage);
      await tx.wait();

      setNewMessage("");
      loadMessage();
    } catch (err) {
      console.error(err);
      setError("Transaction cancelled or failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessage();
  }, [loadMessage]);

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
        border: "1px solid #ddd",
        borderRadius: "8px",
      }}
    >
      <h2>🚀 Simple Web3 Message dApp</h2>

      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <p>
          <b>Connected:</b> {account.slice(0, 6)}...
          {account.slice(-4)}
        </p>
      )}

      {wrongNetwork && (
        <p style={{ color: "red" }}>
          ⚠️ Please switch MetaMask to <b>Sepolia</b> network
        </p>
      )}

      <hr />

      <h4>📩 Message on Blockchain</h4>
      <p
  style={{
    padding: "12px",
    background: "#1e1e1e",
    color: "#ffffff",
    borderRadius: "4px",
    minHeight: "40px",
  }}
>
  {message || "No message yet"}
</p>


      <input
        type="text"
        placeholder="Enter new message"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        style={{ width: "100%", padding: "8px" }}
      />

      <br />
      <br />

      <button onClick={updateMessage} disabled={loading || wrongNetwork}>
        {loading ? "⏳ Sending..." : "Update Message"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: "12px" }}>
          ❌ {error}
        </p>
      )}
    </div>
  );
}

export default App;
