document.addEventListener('DOMContentLoaded', () => {
    fetchStatus();
});

async function fetchStatus() {
    try {
        const res = await fetch('/api/status');
        const data = await res.json();
        updateBalance(data.balance);
    } catch (err) {
        console.error("Failed to fetch status", err);
    }
}

function updateBalance(balance) {
    document.getElementById('balance').innerText = balance;
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toast.className = `toast show ${type}`;
    toastMessage.innerHTML = message;
    
    setTimeout(() => {
        toast.className = 'toast hidden';
    }, 5000);
}

function showMerchantText(text) {
    document.getElementById('merchant-text').innerText = text;
}

async function buyItem(itemId) {
    const qtyInput = document.getElementById(`qty-${itemId}`);
    const quantity = qtyInput.value;
    
    // Get item price securely from attribute for frontend animation purposes
    // (Backend still validates everything independently)
    const card = document.querySelector(`.item-card[data-id="${itemId}"]`);
    const price = parseInt(card.getAttribute('data-price'));
    const parsedQty = parseInt(quantity);
    
    if (isNaN(parsedQty)) {
        showToast("The gods reject your offering... invalid quantity.", "error");
        return;
    }

    // Trigger Scroll Animation
    const scrollContainer = document.getElementById('scroll-container');
    const scrollResult = document.getElementById('scroll-result');
    
    scrollContainer.classList.remove('hidden');
    // Force reflow
    void scrollContainer.offsetWidth;
    scrollContainer.classList.add('show');
    
    const calculatedTotal = price * parsedQty;
    scrollResult.innerText = `${price} × ${parsedQty} = ${calculatedTotal} Gold`;
    scrollResult.className = calculatedTotal < 0 ? 'success' : ''; // Highlight if it results in gain!

    // Wait for the animation before sending request
    setTimeout(async () => {
        scrollContainer.classList.remove('show');
        setTimeout(() => scrollContainer.classList.add('hidden'), 500);

        try {
            const res = await fetch('/api/buy', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    item_id: itemId,
                    quantity: quantity
                })
            });

            const data = await res.json();

            if (res.ok) {
                updateBalance(data.balance);
                
                if (data.flag) {
                    // Special behavior for getting the flag
                    showMerchantText("You are truly worthy... The Ankh is yours.");
                    
                    const flagContainer = document.getElementById('flag-container');
                    const flagText = document.getElementById('flag-text');
                    flagText.innerText = data.flag;
                    flagContainer.classList.remove('hidden');
                    
                    showToast("The Golden Ankh has been revealed!", 'success');
                    document.body.style.boxShadow = "inset 0 0 100px gold";
                    setTimeout(() => document.body.style.boxShadow = "none", 2000);
                } else {
                    showMerchantText(data.message);
                    showToast(data.message, 'success');
                }
            } else {
                showMerchantText(data.error);
                showToast(data.error, 'error');
            }
        } catch (err) {
            console.error(err);
            showToast("The connection to the ancient realm was severed.", "error");
        }
    }, 2000); // 2 second animation delay
}

async function resetGame() {
    try {
        const res = await fetch('/api/reset', { method: 'POST' });
        const data = await res.json();
        if (res.ok) {
            updateBalance(data.balance);
            document.getElementById('flag-container').classList.add('hidden');
            showToast("The timelines have rewoven... Tribute reset.", "success");
            showMerchantText("“Welcome, traveler. To purchase an artifact, present your tribute.”");
        }
    } catch (err) {
        console.error(err);
    }
}
