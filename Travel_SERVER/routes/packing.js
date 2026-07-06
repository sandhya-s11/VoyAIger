import express from 'express';

const router = express.Router();

const PACKING_TEMPLATES = {
  beach: {
    clothing: ['Swimwear (2-3 sets)', 'Light cotton t-shirts', 'Shorts & skirts', 'Flip flops', 'Sandals', 'Sun hat / cap', 'Sunglasses', 'Light evening wear'],
    essentials: ['Sunscreen SPF 50+', 'After-sun lotion', 'Insect repellent', 'Waterproof phone pouch', 'Beach towel', 'Snorkeling gear (optional)'],
    health: ['Oral rehydration salts', 'Antidiarrheal medicine', 'Antihistamines', 'Band-aids', 'Antiseptic cream'],
  },
  mountain: {
    clothing: ['Thermal innerwear', 'Fleece jacket', 'Waterproof jacket', 'Trekking pants', 'Warm socks (3-4 pairs)', 'Gloves', 'Woolen cap / beanie', 'Sturdy trekking boots'],
    essentials: ['Trekking poles', 'Headlamp + extra batteries', 'Sleeping bag', 'Backpack rain cover', 'Energy bars', 'Water purification tablets'],
    health: ['Altitude sickness medicine (Diamox)', 'Pain relievers', 'Blister pads', 'Knee support', 'First aid kit'],
  },
  city: {
    clothing: ['Comfortable walking shoes', 'Smart casual outfits', 'Light jacket', 'Formal wear (if needed)', 'Comfortable jeans', 'Versatile tops'],
    essentials: ['City map / offline maps', 'Portable charger', 'Day backpack', 'Reusable water bottle', 'Umbrella'],
    health: ['Basic first aid kit', 'Hand sanitizer', 'Face masks', 'Pain relievers', 'Antacids'],
  },
  heritage: {
    clothing: ['Modest clothing (cover shoulders/knees)', 'Comfortable walking shoes', 'Scarf / dupatta', 'Light layers', 'Formal wear for evenings'],
    essentials: ['Camera + extra memory cards', 'Guidebook or audio guide app', 'Portable charger', 'Reusable bag', 'Sunscreen'],
    health: ['Basic first aid kit', 'Antacids', 'Antihistamines', 'Hand sanitizer', 'Electrolyte sachets'],
  },
  adventure: {
    clothing: ['Quick-dry athletic wear', 'Compression shorts', 'Waterproof jacket', 'Sturdy boots', 'Moisture-wicking socks', 'Helmet (if not provided)', 'Gloves'],
    essentials: ['GoPro / action camera', 'Waterproof dry bag', 'Carabiner clips', 'Whistle', 'Emergency blanket', 'Multi-tool knife'],
    health: ['Comprehensive first aid kit', 'Muscle pain relief spray', 'Blister pads', 'Knee/ankle support', 'Emergency contact card'],
  },
};

const UNIVERSAL = {
  documents: ['Passport / Aadhar / ID proof', 'Booking confirmations (printed + digital)', 'Travel insurance documents', 'Emergency contacts list', 'Visa documents (if international)'],
  tech: ['Phone + charger', 'Portable power bank', 'Universal adapter', 'Earphones / headphones', 'Laptop (if needed)'],
  toiletries: ['Toothbrush & toothpaste', 'Shampoo & conditioner', 'Body wash / soap', 'Deodorant', 'Moisturizer', 'Lip balm', 'Razor & shaving kit', 'Feminine hygiene products (if needed)'],
  money: ['Cash (local currency)', 'Credit / debit cards', 'UPI apps set up', 'Small denomination notes for tips'],
};

router.post('/generate', async (req, res) => {
  try {
    const { destination, days, category = 'city', weather = 'moderate', travelers = 1 } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ message: 'Destination and days are required' });
    }

    const template = PACKING_TEMPLATES[category] || PACKING_TEMPLATES.city;
    const daysNum = parseInt(days);

    // Scale clothing quantities based on trip duration
    const extraClothing = daysNum > 5 ? [`Extra clothing set (${Math.ceil(daysNum / 3)} sets total)`] : [];
    const laundryNote = daysNum > 7 ? ['Laundry bag', 'Travel detergent / laundry sheets'] : [];

    const packingList = {
      destination,
      days: daysNum,
      category,
      weather,
      travelers: parseInt(travelers),
      sections: [
        { title: '📄 Documents & Money', items: [...UNIVERSAL.documents, ...UNIVERSAL.money], priority: 'critical' },
        { title: '👕 Clothing', items: [...template.clothing, ...extraClothing, ...laundryNote], priority: 'high' },
        { title: '🧴 Toiletries', items: UNIVERSAL.toiletries, priority: 'high' },
        { title: '🎒 Destination Essentials', items: template.essentials, priority: 'high' },
        { title: '💊 Health & Safety', items: template.health, priority: 'medium' },
        { title: '📱 Tech & Gadgets', items: UNIVERSAL.tech, priority: 'medium' },
      ],
      tips: [
        `Pack for ${daysNum} days — plan to do laundry ${daysNum > 7 ? 'once mid-trip' : 'if needed'}`,
        `${category === 'beach' ? 'Apply sunscreen 30 mins before going out' : category === 'mountain' ? 'Acclimatize for 24hrs before high-altitude activities' : 'Wear comfortable shoes — you\'ll walk a lot'}`,
        `Keep all documents in a waterproof pouch`,
        `Share your itinerary with someone back home`,
        travelers > 1 ? `Split essentials among ${travelers} travelers to reduce individual bag weight` : 'Travel light — pack only what you\'ll actually use',
      ],
    };

    res.json({ message: 'Packing list generated', data: packingList });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate packing list', error: err.message });
  }
});

export default router;
