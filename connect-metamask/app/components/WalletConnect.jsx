"use client"

import { useState, useEffect } from "react"
import Web3 from "web3"

export default function WalletConnect () {
    const [account, setAccount] = useState("")
    const [network, setNetwork] = useState("")

    const connectWallet = async () => {
        if (typeof window !== "undefined" && window.ethereum) {
            try {
                await window.ethereum.request({
                    method: "eth_requestAccounts"
                })

                const web3 = new Web3(window.ethereum)

                const accounts = await web3.eth.getAccounts()
                setAccount(accounts[0])

                const networkId = await web3.eth.net.getId()

                let networkName = ""
                switch (networkId) {
                    case 1:
                        networkName = "Ethereum Mainnet"
                        break
                    case 5:
                        networkName = "Goerli Testnet"
                        break
                    case 11155111:
                        networkName = "Sepolia Testnet"
                        break
                    default:
                        networkName = "Unknown Network"
                }

                setNetwork(networkName)
            } catch (error) {
                console.error(error)
            }
        } else {
            alert("Please install Metamask")
        }
    }

    // handle account change
    useEffect(() => {
        if (window.ethereum) {
            window.ethereum.on("accountsChanged", (accounts) => {
                setAccount(accounts[0] || "")
            })

            window.ethereum.on("chainChanged", () => {
                window.location.reload()
            })
        }
    }, [])

    return (
        <div style={{ padding: "20px" }}>
            <h2>Wallet Connect</h2>

            <button onClick={connectWallet}>
                Connect Metamask
            </button>

            <p><strong>Account:</strong> {account || "Not connected"}</p>
            <p><strong>Network:</strong> {network || "N/A"}</p>
        </div>
    )
}