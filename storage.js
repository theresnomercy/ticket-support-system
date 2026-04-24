const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

function initializeData() {
  const initialData = {
    users: [],
    tickets: [],
    nextIds: {
      user: 1,
      ticket: 1
    }
  };
  saveData(initialData);
  return initialData;
}

function renumberTickets(data) {
  // Renumber all tickets sequentially starting from 1
  if (data.tickets && data.tickets.length > 0) {
    // Check if there are any gaps
    const hasGaps = data.tickets.some((ticket, index) => ticket.id !== index + 1);
    
    if (hasGaps) {
      // Renumber all tickets sequentially
      data.tickets.forEach((ticket, index) => {
        ticket.id = index + 1;
      });
      // Update nextIds.ticket to be the correct next number
      data.nextIds.ticket = data.tickets.length + 1;
      return true; // Indicates renumbering was needed
    }
  } else if (data.tickets && data.tickets.length === 0) {
    // No tickets, reset nextId
    data.nextIds.ticket = 1;
  }
  return false; // No renumbering needed
}

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return initializeData();
    }
    const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(fileContent);
    // Automatically renumber tickets to remove any gaps
    const needsRenumbering = renumberTickets(data);
    if (needsRenumbering) {
      saveData(data);
    }
    return data;
  } catch (error) {
    console.error('Error loading data:', error);
    return initializeData();
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving data:', error);
    throw error;
  }
}

function getNextId(type) {
  const data = loadData();
  const id = data.nextIds[type];
  data.nextIds[type]++;
  saveData(data);
  return id;
}

function forceRenumberTickets() {
  const data = loadData();
  if (renumberTickets(data)) {
    saveData(data);
    return true;
  }
  return false;
}

module.exports = {
  loadData,
  saveData,
  getNextId,
  forceRenumberTickets
};

