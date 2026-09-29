const fs = require('fs');
const path = require('path');

const frDir = 'd:/centre-equestre-safi-vs - Copie (2)/public/locales/fr';
const files = fs.readdirSync(frDir).filter(f => f.endsWith('.json'));

const exactEnglishWords = [
  'active', 'inactive', 'retired', 'injured', 'resting', 'healthy', 'sick',
  'gelding', 'mare', 'stallion', 'female', 'male',
  'pending', 'completed', 'canceled', 'cancelled', 'paid', 'unpaid',
  'save', 'cancel', 'edit', 'delete', 'add', 'create', 'update', 'remove',
  'search', 'select', 'choose', 'filter', 'all', 'none',
  'yes', 'no', 'true', 'false', 'loading', 'saving', 'deleting',
  'feed', 'care', 'tack', 'other', 'general',
  'title', 'description', 'date', 'time', 'duration', 'instructor', 'riders', 'level',
  'name', 'first name', 'last name', 'email', 'phone', 'address', 'city', 'country'
];

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(path.join(frDir, file), 'utf8'));
  function scan(obj, prefix = '') {
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (typeof v === 'string') {
        const lower = v.trim().toLowerCase();
        for (const ew of exactEnglishWords) {
          if (lower === ew) {
            console.log(`${file}: ${p} === "${v}"`);
          }
        }
      } else if (typeof v === 'object' && v !== null) {
        scan(v, p);
      }
    }
  }
  scan(data);
}
