require("dotenv").config()
const express = require("express")
const { Web3 } = require("web3");
const { isAddress } = require("web3-validator");
// const {serializeBigInts } = require("./helper")
const { formatEther } = require("ethers")

const app = express()
const web3 = new Web3(process.env.RPC_URL);

// Get Latest block
app.get("/block/latest", async (req, res) => {
    try {
        const blockNumber = await web3.eth.getBlockNumber()
        console.log("blockNumber -> ", blockNumber)
        const block = await web3.eth.getBlock(blockNumber)
        // const safeBlock = serializeBigInts(block);

        // res.json(safeBlock);
        res.json({
            number: block.number.toString(),
            hash: block.hash,
            txCount: block.transactions.length,
            timestamp: block.timestamp.toString()
        });
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// Get wallet balance
app.get("/balance/:address", async (req, res) => {
    try {
        const {address} = req.params

        if (!isAddress(address)) {
            return res.status(400).json({ error: "Invalid address" })
        }

        const balanceWei = await web3.eth.getBalance(address)
        const balanceEth = web3.utils.fromWei(balanceWei, "ether")
        res.json({
            address,
            balance: balanceEth + " ETH"
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get("/block/latest10", async (req, res) => {
    try {
        const latest = await web3.eth.getBlockNumber()

        const blocks = []

        for (let i = 0; i < 10; i++) {
            const block = await web3.eth.getBlock(latest - BigInt(i))

            blocks.push({
                number: block.number.toString(),
                hash: block.hash,
                txCount: block.transactions.length,
                timestamp: block.timestamp.toString()
            })
        }

        res.json(blocks)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.get("/block/:number", async (req, res) => {
    try {
        const blockNumber = BigInt(req.params.number)
        const block = await web3.eth.getBlock(blockNumber)

        if(!block) {
            return res.status(404).json({ error: "Block not found" })
        }

        res.json({
            number: block.number.toString(),
            hash: block.hash,
            txCount: block.transactions.length,
            miner: block.miner
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// Level 2: Latest transactions feed
app.get("/transactions/latest/:count", async (req, res) => {
    try {
        const count = parseInt(req.params.count) || 10
        const latestBlockNumber = await web3.eth.getBlockNumber()

        const txList = []
        let blockChecked = 0

        // Loop until we collect enough transactions
        for (let i = 0; txList.length < count && i < 50; i++) {
            const block = await web3.eth.getBlock(latestBlockNumber - BigInt(i), true)
            blockChecked++

            if(block && block.transactions) {
                for(const tx of block.transactions) {
                    txList.push({
                        hash: tx.hash,
                        from: tx.from,
                        to: tx.to,
                        value: formatEther(tx.value),
                        blockNumber: tx.blockNumber.toString()
                    })
                    if(txList.length >= count) break
                }
            }
        }

        res.json({
            totalBlockChecked: blockChecked,
            transactions: txList
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`)
})