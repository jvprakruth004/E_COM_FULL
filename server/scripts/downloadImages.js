const https = require('https');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const imageUrls = [
  { name: 'Headphones', url: 'https://placehold.co/600x400.png?text=Headphones&font=montserrat' },
  { name: '4K TV', url: 'https://placehold.co/600x400.png?text=4K+TV&font=montserrat' },
  { name: 'Wireless Charger', url: 'https://placehold.co/600x400.png?text=Wireless+Charger&font=montserrat' },
  { name: 'Wallet', url: 'https://placehold.co/600x400.png?text=Wallet&font=montserrat' },
  { name: 'Denim Jacket', url: 'https://placehold.co/600x400.png?text=Denim+Jacket&font=montserrat' },
  { name: 'T-Shirt', url: 'https://placehold.co/600x400.png?text=T-Shirt&font=montserrat' },
  { name: 'Running Shoes', url: 'https://placehold.co/600x400.png?text=Running+Shoes&font=montserrat' },
  { name: 'Sneakers', url: 'https://placehold.co/600x400.png?text=Sneakers&font=montserrat' },
  { name: 'Hiking Boots', url: 'https://placehold.co/600x400.png?text=Hiking+Boots&font=montserrat' },
  { name: 'Water Bottle', url: 'https://placehold.co/600x400.png?text=Water+Bottle&font=montserrat' },
  { name: 'Cookware Set', url: 'https://placehold.co/600x400.png?text=Cookware+Set&font=montserrat' },
  { name: 'Air Purifier', url: 'https://placehold.co/600x400.png?text=Air+Purifier&font=montserrat' },
  { name: 'Novel', url: 'https://placehold.co/600x400.png?text=Novel&font=montserrat' },
  { name: 'Programming Book', url: 'https://placehold.co/600x400.png?text=Programming+Book&font=montserrat' },
  { name: 'Mindfulness', url: 'https://placehold.co/600x400.png?text=Mindfulness&font=montserrat' },
  { name: 'Facial Serum', url: 'https://placehold.co/600x400.png?text=Facial+Serum&font=montserrat' },
  { name: 'Cleanser', url: 'https://placehold.co/600x400.png?text=Cleanser&font=montserrat' },
  { name: 'Lip Color', url: 'https://placehold.co/600x400.png?text=Lip+Color&font=montserrat' },
  { name: 'Resistance Bands', url: 'https://placehold.co/600x400.png?text=Resistance+Bands&font=montserrat' },
  { name: 'Dumbbells', url: 'https://placehold.co/600x400.png?text=Dumbbells&font=montserrat' },
  { name: 'Yoga Mat', url: 'https://placehold.co/600x400.png?text=Yoga+Mat&font=montserrat' },
];

function downloadImage(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        https.get(response.headers.location, (redirectResponse) => {
          redirectResponse.pipe(file);
          file.on('finish', () => {
            file.close();
            resolve();
          });
        });
      } else {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          resolve();
        });
      }
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function downloadAll() {
  console.log('Downloading product images...');
  for (const item of imageUrls) {
    const fileName = `product-${item.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    const dest = path.join(uploadDir, fileName);
    try {
      await downloadImage(item.url, dest);
      console.log(`Downloaded: ${fileName}`);
    } catch (err) {
      console.error(`Failed to download ${item.name}:`, err.message);
    }
  }
  console.log('Done downloading images.');
}

downloadAll();
