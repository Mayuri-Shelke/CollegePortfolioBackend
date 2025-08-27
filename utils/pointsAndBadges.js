// mapping of category -> points (you can tune)
const CATEGORY_POINTS = {
  'technical': 10,
  'non-technical': 5,
  'extracurricular': 8,
  'certification': 6,
  'curriculum': 3
};

// badge thresholds
const BADGES = [
  { name: 'Gold', min: 200 },
  { name: 'Silver', min: 100 },
  { name: 'Bronze', min: 50 },
];

function pointsForCategory(category) {
  return CATEGORY_POINTS[category] || 0;
}

function badgeForPoints(points) {
  if (points >= BADGES[0].min) return BADGES[0].name;
  if (points >= BADGES[1].min) return BADGES[1].name;
  if (points >= BADGES[2].min) return BADGES[2].name;
  return 'None';
}

module.exports = {
  CATEGORY_POINTS,
  pointsForCategory,
  badgeForPoints
};