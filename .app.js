// app.js (module) - Firestore Book Management App
// Uses Firebase v9 modular SDK via CDN imports

// ---- IMPORTS from Firebase CDN (v9 modular) ----
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, doc, onSnapshot, updateDoc,
  deleteDoc, getDocs, query, limit
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

/* ============================
   1) PASTE your firebaseConfig here
   Get this from Firebase console -> Project settings -> SDK -> config
   Example structure:
   const firebaseConfig = {
     apiKey: "AIza....",
     authDomain: "your-project-id.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "...",
     appId: "1:...:web:..."
   };
   ============================ */
const firebaseConfig = {
  /*****  <-- REPLACE THE CONTENTS BELOW WITH YOUR FIREBASE CONFIG --> *****/
  /* Example (dummy):
  apiKey: "AIza...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
  */
};

/* Initialize Firebase */
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* DOM ELEMENTS */
const grid = document.getElementById("grid");
const addForm = document.getElementById("addForm");
const seedBtn = document.getElementById("seedBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

/* Modal elements */
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalImg = document.getElementById("modalImg");
const modalAuthor = document.getElementById("modalAuthor");
const modalPrice = document.getElementById("modalPrice");
const updateAuthorInput = document.getElementById("updateAuthorInput");
const updateAuthorBtn = document.getElementById("updateAuthorBtn");

/* Collection ref name */
const BOOKS_COLLECTION = "books";

/* Helper: create card DOM */
function createCard(docSnapshot) {
  const data = docSnapshot.data();
  const id = docSnapshot.id;

  const card = document.createElement("div");
  card.className = "card";

  // cover image
  const img = document.createElement("img");
  img.src = data.coverImageURL || "";
  img.alt = data.title || "cover";
  card.appendChild(img);

  // title
  const h3 = document.createElement("h3");
  h3.textContent = data.title || "Untitled";
  card.appendChild(h3);

  // author
  const pAuthor = document.createElement("p");
  pAuthor.textContent = "Author: " + (data.author || "-");
  card.appendChild(pAuthor);

  // price
  const pPrice = document.createElement("div");
  pPrice.className = "price";
  pPrice.textContent = "$" + (Number(data.price).toFixed(2) || "0.00");
  card.appendChild(pPrice);

  // actions
  const actions = document.createElement("div");
  actions.className = "actions";

  const updateBtn = document.createElement("button");
  updateBtn.className = "action-btn update";
  updateBtn.textContent = "Update Author";
  updateBtn.addEventListener("click", () => {
    // populate modal fields
    modalTitle.textContent = data.title || "";
    modalImg.src = data.coverImageURL || "";
    modalAuthor.textContent = data.author || "";
    modalPrice.textContent = Number(data.price).toFixed(2) || "0.00";
    updateAuthorInput.value = data.author || "";
    updateAuthorBtn.dataset.docId = id;
    modal.classList.remove("hidden");
  });

  const viewBtn = document.createElement("button");
  viewBtn.className = "action-btn view";
  viewBtn.textContent = "View Details";
  viewBtn.addEventListener("click", () => {
    alert(
      `Title: ${data.title}\nAuthor: ${data.author}\nPrice: $${Number(data.price).toFixed(2)}`
    );
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "action-btn delete";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", async () => {
    if (!confirm("Delete this book?")) return;
    await deleteDoc(doc(db, BOOKS_COLLECTION, id));
    // onSnapshot listener will auto update UI
  });

  actions.appendChild(updateBtn);
  actions.appendChild(viewBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(actions);

  return card;
}

/* Render list - accepts array of snapshots */
function renderList(snapshots) {
  grid.innerHTML = "";
  if (!snapshots || snapshots.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No books available";
    grid.appendChild(empty);
    return;
  }
  snapshots.forEach(snap => {
    const card = createCard(snap);
    grid.appendChild(card);
  });
}

/* Real-time listener: listens to changes in books collection */
function bindRealtimeListener() {
  const colRef = collection(db, BOOKS_COLLECTION);
  // onSnapshot gives real-time updates
  onSnapshot(colRef, (snapshot) => {
    // snapshot.docs is array of QueryDocumentSnapshot
    renderList(snapshot.docs);
  }, (err) => {
    console.error("Listener error:", err);
    alert("Failed to listen to Firestore changes. Check console.");
  });
}

/* Add book - called on form submit */
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const author = document.getElementById("author").value.trim();
  const price = document.getElementById("price").value.trim();
  const imageUrl = document.getElementById("imageUrl").value.trim();

  if (!title || !author || !price || !imageUrl) {
    alert("Please fill all fields");
    return;
  }

  try {
    await addDoc(collection(db, BOOKS_COLLECTION), {
      title,
      author,
      price: Number(price),
      coverImageURL: imageUrl,
      createdAt: Date.now()
    });
    // form reset
    addForm.reset();
  } catch (err) {
    console.error("Add doc error:", err);
    alert("Failed to add book. See console.");
  }
});

/* Update author from modal */
updateAuthorBtn.addEventListener("click", async () => {
  const id = updateAuthorBtn.dataset.docId;
  const newAuthor = updateAuthorInput.value.trim();
  if (!newAuthor) { alert("Author cannot be empty"); return; }
  try {
    await updateDoc(doc(db, BOOKS_COLLECTION, id), { author: newAuthor });
    modal.classList.add("hidden");
  } catch (err) {
    console.error("Update error:", err);
    alert("Failed to update author");
  }
});

/* Close modal */
closeModal.addEventListener("click", () => modal.classList.add("hidden"));

/* Seed demo books (run once) */
seedBtn.addEventListener("click", async () => {
  if (!confirm("This will add 5 demo books to Firestore. Continue?")) return;
  const demo = [
    { title: "Eloquent JavaScript", author: "Marijn Haverbeke", price: 25.99, coverImageURL: "https://images-na.ssl-images-amazon.com/images/I/91asIC1fRwL.jpg" },
    { title: "You Don't Know JS", author: "Kyle Simpson", price: 19.99, coverImageURL: "https://images-na.ssl-images-amazon.com/images/I/51oHUv3EZrL._SX218_BO1,204,203,200_QL40_FMwebp_.jpg" },
    { title: "Clean Code", author: "Robert C. Martin", price: 32.00, coverImageURL: "https://images-na.ssl-images-amazon.com/images/I/41-sN-mzwKL._SX374_BO1,204,203,200_.jpg" },
    { title: "JavaScript: The Good Parts", author: "Douglas Crockford", price: 17.50, coverImageURL: "https://images-na.ssl-images-amazon.com/images/I/41H0R6vQ4GL._SX218_BO1,204,203,200_QL40_FMwebp_.jpg" },
    { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", price: 44.99, coverImageURL: "https://images-na.ssl-images-amazon.com/images/I/41j3Qe6r4BL._SX379_BO1,204,203,200_.jpg" }
  ];

  try {
    for (const b of demo) {
      await addDoc(collection(db, BOOKS_COLLECTION), { ...b, createdAt: Date.now() });
    }
    alert("Seeded demo books.");
  } catch (err) {
    console.error("Seeding error:", err);
    alert("Failed to seed demos. See console.");
  }
});

/* Clear all books (DANGEROUS) */
clearAllBtn.addEventListener("click", async () => {
  if (!confirm("This will delete ALL books in Firestore collection 'books'. Continue?")) return;
  try {
    const q = query(collection(db, BOOKS_COLLECTION));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      await deleteDoc(doc(db, BOOKS_COLLECTION, d.id));
    }
    alert("Cleared all books.");
  } catch (err) {
    console.error("Clear error:", err);
    alert("Failed to clear. See console.");
  }
});

/* Start listening on load */
bindRealtimeListener();
