import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";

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

const hardcodedBouquets = [
  { name: 'Soft Thumbelina Bouquet', price: '₱700', image: '/images/Soft Thumbelina Bouquet (1).jfif', mainFlowers: ['1 Stem Stargazer Lily', '1 Pink Gerbera', '1 Pink Carnation'], fillers: ['Pink Daisy Chrysanthemum', 'Gypsophila', 'Chamomile'] },
  { name: 'Soft Thumbelina Bouquet', price: '₱800', image: '/images/Soft Thumbelina bouquet (2).jfif', mainFlowers: ['1 Stem Stargazer Lily', '3 Pink China Rose'], fillers: ['Green Button Chrysanthemums', 'Pink Daisy Chrysanthemums', 'Snapdragon', 'Eucalyptus'] },
  { name: 'Soft Thumbelina Bouquet', price: '₱1,300', image: '/images/Soft Thumbelina bouquet (3).jfif', mainFlowers: ['1 Stem Double Petal Stargazer Lily', '3 Pink Gerbera', '2 Pink Carnation'], fillers: ['Pink Daisy Chrysanthemum', 'Green Button Chrysanthemum', 'Chamomile', 'Gypsophila', 'Snapdragon'] },
  { name: 'Soft Thumbelina Bouquet', price: '₱1,500', image: '/images/Soft Thumbelina Bouquet (4).jfif', mainFlowers: ['1 Stem Double Petal Stargazer Lily', '3 Pink Rose', '3 Pink Carnation', '2 Pink Gerbera'], fillers: ['Green Button Chrysanthemum', 'Pink Daisy Chrysanthemum', 'Snapdragon', 'Chamomile'] },
  { name: 'Veto Bouquet', price: '₱300', image: '/images/Veto (2.jfif', mainFlowers: ['3 pcs Sunflower'], fillers: ['Chamomile'] },
  { name: 'Veto Bouquet', price: '₱400', image: '/images/Veto (1).jfif', mainFlowers: ['3 pcs Sunflower'], fillers: ['Aster', 'Eucalyptus'] },
  { name: 'Veto Bouquet', price: '₱600', image: '/images/Veto (3.jfif', mainFlowers: ['3 pcs Sunflower'], fillers: ['Gypsophila', 'Goldenrod'] },
  { name: 'Veto Bouquet', price: '₱1,000', image: '/images/Veto (4).jfif', mainFlowers: ['8 pcs Sunflower'], fillers: ['Aster', 'Golden Rod'] },
  { name: 'Munchkin Bouquet', price: '₱350', image: '/images/Munchkin Bouquet (1).jfif', mainFlowers: ['1 Pc Pink China Rose', 'Pompom Chrysanthemums'], fillers: ['Gypsophila', 'Chamomile'] },
  { name: 'Munchkin Bouquet', price: '₱500', image: '/images/Munchkin bouquet (2).jfif', mainFlowers: ['5 Pcs China Rose'], fillers: ['Aster', 'Alstroemeria'] },
  { name: 'Munchkin Bouquet', price: '₱600', image: '/images/Munchkin Bouquet (3).jfif', mainFlowers: ['5 pcs China Rose'], fillers: ['Gypsophila'] },
  { name: 'Munchkin Bouquet', price: '₱600', image: '/images/Munchkin Bouquet (7).jfif', mainFlowers: ['5 Pcs Blue China Rose'], fillers: ['Snapdragon', 'Aster'] },
  { name: 'Munchkin Bouquet', price: '₱600', image: '/images/Munchkin Bouquet (8).jfif', mainFlowers: ['5pcs Red China Rose'], fillers: ['Chamomile', 'Snapdragon'] },
  { name: 'Munchkin Bouquet', price: '₱600', image: '/images/Munchkin Bouquet (9).jfif', mainFlowers: ['3 Pcs Pink China Rose', '2 Pc White China Rose'], fillers: ['Eucalyptus', 'Pink Daisy Chrysanthemums'] },
  { name: 'Munchkin Bouquet', price: '₱1,200', image: '/images/Munchkin bouquet (4).jfif', mainFlowers: ['3 Pcs Pink China Rose', '3 Pcs Red China Rose', '3 Pcs Carnation'], fillers: ['Chamomile', 'Eucalyptus', 'Gypsophila', 'Snapdragon'] },
  { name: 'Munchkin Bouquet', price: '₱1,500', image: '/images/Munchkin Bouquet (5).jfif', mainFlowers: ['24 pcs Local Rose', '10 Pcs Carnation'], fillers: ['Gypsophila'] },
  { name: 'Munchkin Bouquet', price: '₱1,500', image: '/images/Munchkin Bouquet (6).jfif', mainFlowers: ['6 pcs China Rose'], fillers: ['Chamomile', 'Green button Chrysanthemums', 'Eucalyptus', 'Snapdragon'] },
  { name: 'Mallows Bouquet', price: '₱500', image: '/images/Mallows bouquet (1).jfif', mainFlowers: ['10 pcs Gerbera'], fillers: ['Aster'] },
  { name: 'Mallows Bouquet', price: '₱599', image: '/images/Mallows Bouquet (2).jfif', mainFlowers: ['10 pcs Gerbera', 'Pompom Chrysanthemums', 'Cluster Carnation'], fillers: ['Aster'] },
  { name: 'Mallows Bouquet', price: '₱1,500', image: '/images/Mallows Bouquet (3).jfif', mainFlowers: ['10 pcs Gerbera', '3 pcs Tulips'], fillers: ['Eucalyptus'] },
  { name: 'Matcha Bouquet', price: '₱150 - ₱350', image: '/images/Macha Bouquet (1).jfif', mainFlowers: ['10 pcs Bills (₱150) with 1 fresh sunflower', '15 pcs Bills (₱200) with 1 fresh sunflower', '20 pcs Bills (₱250) with 1 fresh sunflower', '25 pcs Bills (₱300) with 1 fresh sunflower', '30 pcs Bills (₱350) with 1 fresh sunflower'], fillers: ['Matching Matcha Wrap', 'Greenery'] },
  { name: 'Mochi Bouquet', price: '₱250', image: '/images/Mochi Bouquet (1).jfif', mainFlowers: ['2 Pcs Carnation'], fillers: ['Pink Daisy Chrysanthemum', 'Aster'] },
  { name: 'Mochi Bouquet', price: '₱199', image: '/images/Mochi Bouquet (2).jfif', mainFlowers: ['2 Pcs Carnation'], fillers: ['Pink Daisy Chrysanthemum', 'Chamomile'] },
  { name: 'Mochi Bouquet', price: '₱500', image: '/images/Mochi Bouquet (3).jfif', mainFlowers: ['10 Pcs Carnation'], fillers: ['Snapdragon', 'Chamomile'] },
  { name: 'Mochi Bouquet', price: '₱699', image: '/images/Mochi Bouquet (4).jfif', mainFlowers: ['10 Pcs Carnation', 'Pompom Chrysanthemum'], fillers: ['Alstroemeria'] },
  { name: 'Mochi Bouquet', price: '₱799', image: '/images/Mochi Bouquet (5).jfif', mainFlowers: ['10 Pcs Carnation', '1 Tulip'], fillers: ['Aster'] },
  { name: 'Mochi Bouquet', price: '₱999', image: '/images/Mochi bouquet (6).jfif', mainFlowers: ['carnation', 'pompom chrysanthemums'], fillers: ['chamomile'] },
  { name: 'Nala Bouquet', price: '₱999', image: '/images/Nala bouquet.jfif', mainFlowers: ['Lisianthus', 'pompom chrysanthemums'], fillers: ['chamomile'] },
  { name: 'Nala Bouquet', price: '₱1,500', image: '/images/Nala Bouquet (2).jfif', mainFlowers: ['7 Stems Lisianthus'], fillers: ['Chrysanthemums', 'Misty'] },
  { name: 'Nami Bouquet', price: '₱1,100', image: '/images/Nami Bouquet (1).jfif', mainFlowers: ['1 Stem Stargazer lily'], fillers: ['Purple Daisy Chrysanthemums', 'Green button Chrysanthemums', 'Chamomile'] },
  { name: 'Nami Bouquet', price: '₱1,500', image: '/images/Nami Bouquet (2).jfif', mainFlowers: ['1 Stem Double Petal Stargazer lily', '3 Pcs Gerbera', 'Cluster Carnation', 'Pompom Chrysanthemums'], fillers: ['aster'] },
  { name: 'Nami Bouquet', price: '₱700', image: '/images/Nami Bouquet (3).jfif', mainFlowers: ['2 buds Double petal stargazer lily'], fillers: ['Pompom Chrysanthemum'] },
  { name: 'Nami Bouquet', price: '₱600', image: '/images/Nami Bouquet (4).jfif', mainFlowers: ['2 buds Single petal stargazer lily'], fillers: ['Pink Daisy Chrysanthemum'] },
  { name: 'Nami Bouquet', price: '₱700', image: '/images/Nami Bouquet (5).jfif', mainFlowers: ['1 Stem Stargazer lily'], fillers: ['Purple Daisy Chrysanthemums'] },
  { name: 'Nami Bouquet', price: '₱400', image: '/images/Nami Bouquet (6).jfif', mainFlowers: ['1 bud Stargazer lily'], fillers: ['Purple Daisy Chrysanthemums'] },
  { name: 'Nami Bouquet', price: '₱500', image: '/images/Nami Bouquet (7).jfif', mainFlowers: ['1 bud Double petal Stargazer lily'], fillers: ['Purple Daisy Chrysanthemums', 'Aster'] },
  { name: 'Spring Thumbelina Bouquet', price: '₱1,200', image: '/images/Spring Thumbelina bouquet (1).jfif', mainFlowers: ['5 Pcs Sunflower', '5 Pcs Pink Gerbera', '1 Stem Stargazer Lily'], fillers: ['Yellow Button Chrysanthemums', 'Yellow Malaysian Chrysanthemums', 'Chamomile', 'Alstroemeria'] },
  { name: 'Nami Bouquet', price: '₱500', image: '/images/Nami bouquet (8).jfif', mainFlowers: ['Double petal lily'], fillers: ['Chrysanthemums', 'Aster'] },
  { name: 'Nami Bouquet', price: '₱500', image: '/images/Nami bouquet (9).jfif', mainFlowers: ['1 bud stargazer lily', 'Lisianthus'], fillers: ['Gypsophila'] },
  { name: 'Mochi Bouquet', price: '₱1,500', image: '/images/Mochi bouquet (7).jfif', mainFlowers: ['Lisianthus', 'Carnation'], fillers: ['Statice', 'Gypsophila', 'Cluster Carnation'] },
  { name: 'Mochi Bouquet', price: '₱1,000', image: '/images/Mochi bouquet (8).jfif', mainFlowers: ['Carnation blue', 'Sunlight blue'], fillers: ['Chamomile'] },
  { name: 'Solace Bouquet', price: '₱1,000', image: '/images/Solace  Bouquet (1).jfif', mainFlowers: ['Tulip'], fillers: ['Gypsophila', 'Aster'] },
  { name: 'Solace Bouquet', price: '₱600', image: '/images/Solace  Bouquet (2).jfif', mainFlowers: ['Tulip'], fillers: [] },
  { name: 'Solace Bouquet', price: '₱1,000', image: '/images/Solace  Bouquet (3).jfif', mainFlowers: ['Tulip'], fillers: ['Gypsophila'] },
  { name: 'Solace Bouquet', price: '₱1,800', image: '/images/Solace  Bouquet (4).jfif', mainFlowers: ['Tulip'], fillers: ['Gypsophila'] },
  { name: 'Solace Bouquet', price: '₱750', image: '/images/Solace  Bouquet (5).jfif', mainFlowers: ['Tulip'], fillers: ['Gypsophila', 'Statice'] }
];

async function run() {
  console.log("Migrating bouquets...");
  for(let i = 0; i < hardcodedBouquets.length; i++) {
    const b = hardcodedBouquets[i];
    await addDoc(collection(db, "bouquets"), {
      ...b,
      createdAt: new Date(Date.now() - i * 1000).toISOString()
    });
    console.log(`Added ${b.name}`);
  }
  console.log("Done!");
  process.exit(0);
}

run();
