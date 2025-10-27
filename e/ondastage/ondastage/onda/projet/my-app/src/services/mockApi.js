import { faker } from '@faker-js/faker';

// Génération de données mock
const generateTickets = (count = 10) => {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    title: faker.hacker.phrase(),
    description: faker.lorem.paragraph(),
    status: faker.helpers.arrayElement(['open', 'in_progress', 'resolved', 'closed']),
    priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'urgent']),
    createdAt: faker.date.recent(),
    updatedAt: faker.date.recent(),
    assignedTo: faker.helpers.arrayElement([null, {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      email: faker.internet.email(),
    }]),
    creator: {
      id: faker.string.uuid(),
      name: faker.person.fullName(),
      email: faker.internet.email(),
    }
  }));
};

const generateNotifications = (count = 5) => {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    type: faker.helpers.arrayElement(['ticket_assigned', 'ticket_updated', 'ticket_resolved']),
    message: faker.lorem.sentence(),
    read: faker.datatype.boolean(),
    createdAt: faker.date.recent(),
    ticketId: faker.string.uuid()
  }));
};

const generateStats = () => ({
  totalTickets: faker.number.int({ min: 100, max: 1000 }),
  openTickets: faker.number.int({ min: 10, max: 100 }),
  resolvedToday: faker.number.int({ min: 5, max: 50 }),
  averageResponseTime: faker.number.float({ min: 1, max: 24, precision: 0.1 })
});

const generateTechnicianStats = () => {
  return Array.from({ length: 5 }, () => ({
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    ticketsResolved: faker.number.int({ min: 10, max: 100 }),
    averageResponseTime: faker.number.float({ min: 1, max: 24, precision: 0.1 }),
    satisfaction: faker.number.float({ min: 3, max: 5, precision: 0.1 })
  }));
};

const generateTicketTrends = () => {
  return Array.from({ length: 7 }, (_, index) => ({
    date: faker.date.recent(index),
    created: faker.number.int({ min: 5, max: 30 }),
    resolved: faker.number.int({ min: 5, max: 30 })
  }));
};

// Mock API endpoints
export const mockApi = {
  // Tickets
  getTickets: async (params = {}) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    return generateTickets(15);
  },

  // Notifications
  getNotifications: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return generateNotifications(8);
  },

  // Admin Statistics
  getAdminStats: async (period) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return generateStats();
  },

  getTechnicianStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return generateTechnicianStats();
  },

  getTicketTrends: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return generateTicketTrends();
  },

  // Support Tickets
  getSupportTickets: async (params = {}) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateTickets(20);
  }
};

export default mockApi; 