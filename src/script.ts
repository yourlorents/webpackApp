document.getElementById("generate")?.addEventListener("click", async () => {
  const status = document.getElementById("status");
  if (!status) return;
  status.textContent = "Loading...";

  try {
    const response = await fetch(
      "https://quoteslate.vercel.app/api/quotes/random",
    );
    const data = await response.json();
    const post = document.getElementById("post") as HTMLTextAreaElement;
    if (post) post.value = data.quote;
    status.textContent = "Succes";
  } catch (e: any) {
    status.textContent = "Error fetching quote";
    console.error("Error fetching quote", e.message);
  }
});

document.getElementById("save")?.addEventListener("click", async () => {
  const post = document.getElementById("post") as HTMLTextAreaElement;
  const postContent = post.value;
  const status = document.getElementById("status");

  if (!status) return;

  if (!postContent) {
    status.textContent = "No post to save";
    return;
  }

  status.textContent = "Saving post...";
  try {
    await new Promise((resolve, reject) => {
      setTimeout(resolve, 1500);
    }); // Simulate network timeout
    post.value = "";
    status.textContent = "Post saved";
    return;
  } catch (e: any) {
    status.textContent = "Error saving post";
    console.log("Error saving post", e.message);
    return;
  }
});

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
    const data = JSON.parse(event.data);

    if (data.method === "depth_update") {
      const price = data.params?.[1]?.bids?.[0]?.[0];
      const priceElement = document.getElementById("price");
      const trendElement = document.getElementById("trend");

      if (price && priceElement && trendElement) {
        const priceDiff =
          parseFloat(priceElement.textContent.substring(1)) - price;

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
