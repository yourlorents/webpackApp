"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var _a, _b;
(_a = document.getElementById("generate")) === null || _a === void 0 ? void 0 : _a.addEventListener("click", () => __awaiter(void 0, void 0, void 0, function* () {
    const status = document.getElementById("status");
    if (!status)
        return;
    status.textContent = "Loading...";
    try {
        const response = yield fetch("https://quoteslate.vercel.app/api/quotes/random");
        const data = yield response.json();
        const post = document.getElementById("post");
        if (post)
            post.value = data.quote;
        status.textContent = "Succes";
    }
    catch (e) {
        status.textContent = "Error fetching quote";
        console.error("Error fetching quote", e.message);
    }
}));
(_b = document.getElementById("save")) === null || _b === void 0 ? void 0 : _b.addEventListener("click", () => __awaiter(void 0, void 0, void 0, function* () {
    const post = document.getElementById("post");
    const postContent = post.value;
    const status = document.getElementById("status");
    if (!status)
        return;
    if (!postContent) {
        status.textContent = "No post to save";
        return;
    }
    status.textContent = "Saving post...";
    try {
        yield new Promise((resolve, reject) => {
            setTimeout(resolve, 1500);
        }); // Simulate network timeout
        post.value = "";
        status.textContent = "Post saved";
        return;
    }
    catch (e) {
        status.textContent = "Error saving post";
        console.log("Error saving post", e.message);
        return;
    }
}));
let socket;
function connect() {
    const socket = new WebSocket("wss://api.whitebit.com/ws");
    const currencyStatus = document.getElementById("currency_status");
    if (currencyStatus) {
        currencyStatus.textContent = " Connecting...";
        currencyStatus.className = "connecting";
    }
    socket.onopen = () => {
        console.log("Connected to Whitebit API");
        if (currencyStatus) {
            currencyStatus.textContent = " Connected";
            currencyStatus.className = "connected";
        }
        //Subscribe to BTC/USDT price updates
        const message = {
            id: 1,
            method: "depth_subscribe",
            params: ["BTC_USDT", 1, "0"],
        };
        socket.send(JSON.stringify(message));
    };
    socket.onmessage = (event) => {
        var _a, _b, _c, _d;
        const data = JSON.parse(event.data);
        if (data.method === "depth_update") {
            const price = (_d = (_c = (_b = (_a = data.params) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.bids) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d[0];
            const priceElement = document.getElementById("price");
            const trendElement = document.getElementById("trend");
            if (price && priceElement && trendElement) {
                const priceDiff = parseFloat(priceElement.textContent.substring(1)) - price;
                const trend = priceDiff > 0 ? "↑" : "⭣";
                const trendStyle = priceDiff > 0 ? "connected" : "disconnected";
                trendElement.textContent = trend;
                trendElement.className = trendStyle;
                priceElement.textContent = `$${price}`;
            }
        }
    };
    socket.onclose = (event) => {
        console.log("Disconnected from Whitebit API", event);
        if (currencyStatus) {
            currencyStatus.textContent = " Disconnected";
            currencyStatus.className = "disconnected";
        }
        setTimeout(() => connect(), 3000); // Reconnect after 3 seconds if disconnected.
    };
    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        if (currencyStatus) {
            currencyStatus.textContent = " Disconnected";
            currencyStatus.className = "disconnected";
        }
    };
}
connect();
