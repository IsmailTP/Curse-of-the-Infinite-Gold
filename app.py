from flask import Flask, request, jsonify, session, send_from_directory
import os

app = Flask(__name__, static_folder='static', static_url_path='')
app.secret_key = 'ancient_tomb_secret_0x666'

ITEMS = {
    'clay_token': {'name': 'Clay Token', 'price': 1},
    'desert_charm': {'name': 'Desert Charm', 'price': 5},
    'golden_ankh': {'name': 'Golden Ankh', 'price': 1000}
}

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/api/status', methods=['GET'])
def get_status():
    if 'balance' not in session:
        session['balance'] = 10
    return jsonify({"balance": session['balance']})

@app.route('/api/buy', methods=['POST'])
def buy_item():
    if 'balance' not in session:
        session['balance'] = 10
        
    data = request.json
    if not data:
        return jsonify({"error": "The gods reject your offering... invalid request."}), 400

    item_id = data.get('item_id')
    quantity = data.get('quantity')
    
    if item_id not in ITEMS:
        return jsonify({"error": "The gods reject your offering... item unknown."}), 400
        
    try:
        qty = int(quantity)
    except (ValueError, TypeError):
        return jsonify({"error": "The gods reject your offering... invalid quantity."}), 400
        
    item = ITEMS[item_id]
    
    # THE LOGIC FLAW: No check for negative quantity
    # Total Tribute = Price × Quantity
    total_cost = item['price'] * qty
    
    if session['balance'] >= total_cost:
        session['balance'] -= total_cost
        
        if item_id == 'golden_ankh' and qty >= 1:
            return jsonify({
                "success": True,
                "message": "You have obtained the Golden Ankh! Here is your reward: NOD{logic_flaw_0x666_tomb}",
                "balance": session['balance'],
                "flag": "NOD{logic_flaw_0x666_tomb}"
            })
            
        return jsonify({
            "success": True,
            "message": f"Offering accepted. You obtained {qty} {item['name']}.",
            "balance": session['balance']
        })
    else:
        return jsonify({"error": "The gods reject your offering... insufficient Gold Tribute."}), 400

@app.route('/api/reset', methods=['POST'])
def reset():
    session.clear()
    session['balance'] = 10
    return jsonify({"success": True, "balance": session['balance']})

if __name__ == '__main__':
    # Start on port 8000
    app.run(host='0.0.0.0', port=8008, debug=False)
