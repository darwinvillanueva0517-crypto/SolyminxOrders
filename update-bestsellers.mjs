import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, updateDoc, doc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJSI5dp23w3IFXj3Toe8Tm8WxPAbxe5h0",
  authDomain: "solyminxorders.firebaseapp.com",
  projectId: "solyminxorders",
  storageBucket: "solyminxorders.firebasestorage.app",
  messagingSenderId: "994917582438",
  appId: "1:994917582438:web:2c7fc3a44acc098b9d0fa7",
  measurementId: "G-23BQ4CG015"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function run() {
  console.log("Fetching orders to determine best sellers...");
  const ordersSnap = await getDocs(collection(db, "orders"));
  const counts = {};
  
  ordersSnap.forEach(docSnap => {
    const o = docSnap.data();
    if (o.status === 'Completed') {
      (o.items || []).forEach(item => {
        const itemName = typeof item === 'string' ? item : (item.name || '');
        if (itemName) {
          const normName = itemName.replace(' Bouquet', '').toLowerCase().trim();
          counts[normName] = (counts[normName] || 0) + 1;
        }
      });
    }
  });

  const topBouquets = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0]);

  console.log("Top bouquets found:", topBouquets);

  console.log("Updating bouquets collection...");
  const bouquetsSnap = await getDocs(collection(db, "bouquets"));
  
  for (const bDoc of bouquetsSnap.docs) {
    const b = bDoc.data();
    const normName = (b.name || '').replace(' Bouquet', '').toLowerCase().trim();
    const isBestSeller = topBouquets.includes(normName);
    
    if ((b.isBestSeller || false) !== isBestSeller) {
      console.log(`Updating ${b.name} (${b.number || ''}) -> isBestSeller: ${isBestSeller}`);
      await updateDoc(doc(db, "bouquets", bDoc.id), { isBestSeller });
    }
  }
  
  console.log("Successfully updated best sellers!");
  process.exit(0);
}

run().catch(console.error);
