import {
  customerService,
  entityService,
  orderService,
  paymentService,
} from './database';
import {subDays} from 'date-fns';

export const seedDatabase = async () => {
  console.log('Starting seed...');
  
  // 1. Create Templates
  const templates = [
    {name: 'Shirt', price: 400, fields: ['Length', 'Chest', 'Shoulder', 'Sleeve']},
    {name: 'Pant', price: 600, fields: ['Length', 'Waist', 'Hips', 'Bottom']},
    {name: 'Kurta', price: 800, fields: ['Length', 'Chest', 'Waist', 'Sleeve']},
  ];

  const templateIds = [];
  
  for (const t of templates) {
    // Check if exists? simpler to just create duplicate for testing or catch error
    try {
      const id = await entityService.create(t.name, t.price);
      templateIds.push({id, ...t});
      
      for (const field of t.fields) {
        await entityService.addField(id, field, 'number');
      }
    } catch (e) {
      console.log('Template likely exists, skipping', e);
      // Try to fetch existing if needed, but for now just ignore
    }
  }

  // 2. Create Customers
  const customerIds = [];
  for (let i = 1; i <= 20; i++) {
    try {
      const id = await customerService.create(
          `Customer ${i}`,
          `99988877${i.toString().padStart(2, '0')}`,
          `Test Address ${i}, City`
      );
      customerIds.push(id);
    } catch (e) {
      // Ignore unique constraint
    }
  }

  // 3. Create Orders & Payments over last 6 months
  const now = new Date();
  
  // Need to fetch valid customer IDs if creation failed (skipped for simplicity, assuming fresh DB or handled)
  // Let's assume we have some customerIds now. If empty, fetch all.
  const allCustomers = await customerService.getAll();
  
  for (const customer of allCustomers) {
    // Create 1-5 orders per customer
    const orderCount = Math.floor(Math.random() * 5) + 1;
    
    for (let k = 0; k < orderCount; k++) {
      const daysAgo = Math.floor(Math.random() * 180); // 6 months
      const date = subDays(now, daysAgo);
      const dbDate = date.toISOString().split('T')[0];
      
      // Random template
      const template = templates[Math.floor(Math.random() * templates.length)];
      // We need entityId. fetch all entities to be safe
      const allEntities = await entityService.getAll();
      const entity = allEntities.find(e => e.name === template.name) || allEntities[0];
      
      if (!entity) continue;

      const price = entity.default_price || 500;
      
      // Create Order
      const orderId = await orderService.create(customer.id, price, dbDate);
      
      await orderService.addItem(orderId, entity.id, entity.name, price, {});
      
      // Randomly update status
      const statusRoll = Math.random();
      if (statusRoll > 0.8) {
        await orderService.updateStatus(orderId, 'delivered');
        await orderService.updateStatus(orderId, 'delivered');
        // Full payment
        await paymentService.addPayment(customer.id, price, 'Full Payment', orderId, dbDate);
      } else if (statusRoll > 0.5) {
        await orderService.updateStatus(orderId, 'completed');
        // Partial payment
        await paymentService.addPayment(customer.id, price / 2, 'Advance', orderId, dbDate);
      } else {
        await orderService.updateStatus(orderId, 'in_progress');
      }
    }
  }

  // Data generation complete
};
