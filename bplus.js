
class BPlusNode {
  constructor(isLeaf = false) {
    this.isLeaf = isLeaf;
    this.keys = [];
    this.children = [];
    this.next = null; // pointeur vers la feuille suivante
  }
}


class BPlusTree {
  constructor(order) {
    this.order = order;
    this.root = new BPlusNode(true);
  }

  // --- Insertion d'une liste de valeurs ---
  insertList(values) {
    for (let v of values) {
      this.insert(v);
    }
  }

  // --- Insertion d'une clé ---
  insert(value) {
    let root = this.root;

    // Si la racine est pleine → scission
    if (root.keys.length === this.order - 1) {
      let newRoot = new BPlusNode(false);
      newRoot.children.push(root);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
    }
    this._insertNonFull(this.root, value);
  }

  _insertNonFull(node, value) {
    if (node.isLeaf) {
      // Insertion dans une feuille
      node.keys.push(value);
      node.keys.sort((a, b) => a - b);
    } else {
      // Trouver l'enfant où descendre
      let i = node.keys.length - 1;
      while (i >= 0 && value < node.keys[i]) i--;
      i++;
      if (node.children[i].keys.length === this.order - 1) {
        this.splitChild(node, i);
        if (value > node.keys[i]) i++;
      }
      this._insertNonFull(node.children[i], value);
    }
  }

  splitChild(parent, index) {
    let node = parent.children[index];
    let mid = Math.floor(this.order / 2);
    let newNode = new BPlusNode(node.isLeaf);

    newNode.keys = node.keys.splice(mid);
    if (!node.isLeaf) {
      newNode.children = node.children.splice(mid + 1);
      parent.keys.splice(index, 0, node.keys.pop());
    } else {
      // Feuille : clé médiane reste dans la feuille
      let promote = newNode.keys[0];
      parent.keys.splice(index, 0, promote);
      newNode.next = node.next;
      node.next = newNode;
    }
    parent.children.splice(index + 1, 0, newNode);
  }

  // --- Suppression simplifiée ---
  delete(value) {
    this._deleteValue(this.root, value);
  }

  _deleteValue(node, value) {
    if (node.isLeaf) {
      node.keys = node.keys.filter(k => k !== value);
    } else {
      let i = 0;
      while (i < node.keys.length && value > node.keys[i]) i++;
      this._deleteValue(node.children[i], value);
    }
  }
}


let tree = null;

function createTree() {
  const order = parseInt(document.getElementById("order").value);
  
  tree = new BPlusTree(order);
  drawTree();
}
function insertValues() {
  const input = document.getElementById("value").value;
  if (!input  !tree) return;
  const values = input.split(",").map(v => parseInt(v.trim())).filter(v => !isNaN(v));
  tree.insertList(values);
  drawTree();
}

function deleteValue() {
  const value = parseInt(document.getElementById("value").value);
  if (tree && !isNaN(value)) {
    tree.delete(value);
    drawTree();
  }
}

function drawTree() {
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!tree) return;
  drawNode(ctx, tree.root, canvas.width / 2, 50, 200);

  // Dessiner le chaînage horizontal entre les feuilles
  drawLeafConnections(ctx, tree.root);
}

function drawNode(ctx, node, x, y, spacing) {
  const boxWidth = node.keys.length * 40 + 20;
  const boxHeight = 40;

  ctx.beginPath();
  ctx.rect(x - boxWidth / 2, y, boxWidth, boxHeight);
  ctx.strokeStyle = "#007BFF";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = "16px Segoe UI";
  ctx.fillStyle = "#007BFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < node.keys.length; i++) {
    ctx.fillText(node.keys[i], x - boxWidth / 2 + 30 + i * 40, y + 20);
  }
  if (!node.isLeaf) {
    const childY = y + 80;
    for (let i = 0; i < node.children.length; i++) {
      const childX = x - spacing / 2 + (i * spacing) / (node.children.length - 1  1);
      ctx.beginPath();
      ctx.moveTo(x, y + boxHeight);
      ctx.lineTo(childX, childY);
      ctx.stroke();
      drawNode(ctx, node.children[i], childX, childY, spacing / 2);
    }
  }
}

// --- Dessiner le chaînage entre feuilles ---
function drawLeafConnections(ctx, node) {
  // Trouver la première feuille
  while (!node.isLeaf) node = node.children[0];

  let y = 0;
  while (node) {
    const boxWidth = node.keys.length * 40 + 20;
    const x = 100 + y * 200;
    if (node.next) {
      const nextX = x + 200;
      const nextY = y * 100 + 200;
      ctx.beginPath();
      ctx.strokeStyle = "#28a745";
      ctx.moveTo(x + boxWidth / 2, 150 + y * 100);
      ctx.lineTo(nextX - boxWidth / 2, 150 + y * 100);
      ctx.stroke();
    }
    node = node.next;
    y++;
  }
}