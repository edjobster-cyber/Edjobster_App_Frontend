const API_KEY = 'ZVDg8OGeOuvBk24DDYJvYfDqMBZTTzhq';
const BASE_URL = 'https://api.coresignal.com/cdapi/v2';

const defaultHeaders = {
  'Content-Type': 'application/json',
  'apikey': API_KEY
};

/**
 * Search for employees based on criteria
 * @param {Object} searchParams - Search parameters
 * @param {string} searchParams.jobTitle - Job title to search for
 * @param {string[]} searchParams.countries - Array of country codes (e.g., ['US', 'CA'])
 * @param {number} minExperienceMonths - Minimum experience in months
 * @returns {Promise<number[]>} - Array of employee IDs
 */
export const searchEmployees = async ({ jobTitle, countries, minExperienceMonths = 0 }) => {
  try {
    const query = {
      query: {
        bool: {
          must: [
            {
              match: {
                active_experience_title: jobTitle
              }
            },
            {
              terms: {
                location_country_iso2: countries
              }
            },
            {
              range: {
                total_experience_duration_months: {
                  gte: minExperienceMonths
                }
              }
            }
          ]
        }
      }
    };

    const response = await fetch(`${BASE_URL}/employee_multi_source/search/es_dsl`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(query)
    });

    if (!response.ok) {
      throw new Error(`Error searching employees: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error in searchEmployees:', error);
    throw error;
  }
};

/**
 * Get employee details by ID
 * @param {number} employeeId - Employee ID
 * @returns {Promise<Object>} - Employee details
 */
export const getEmployeeDetails = async (employeeId) => {
  try {
    const response = await fetch(`${BASE_URL}/employee_multi_source/collect/${employeeId}`, {
      method: 'GET',
      headers: defaultHeaders
    });

    if (!response.ok) {
      throw new Error(`Error fetching employee ${employeeId}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error in getEmployeeDetails for ID ${employeeId}:`, error);
    throw error;
  }
};

/**
 * Search and get detailed information for multiple employees
 * @param {Object} searchParams - Search parameters
 * @param {string} searchParams.jobTitle - Job title to search for
 * @param {string[]} searchParams.countries - Array of country codes
 * @param {number} searchParams.minExperienceMonths - Minimum experience in months
 * @param {number} [limit=10] - Maximum number of results to return
 * @returns {Promise<Object[]>} - Array of detailed employee objects
 */
export const searchAndGetEmployeeDetails = async (searchParams, limit = 10) => {
  try {
    // First, search for employee IDs
    const employeeIds = await searchEmployees(searchParams);
    
    // Limit the number of results
    const limitedIds = employeeIds.slice(0, limit);
    
    // Fetch details for each employee
    const employeePromises = limitedIds.map(id => getEmployeeDetails(id));
    const employees = await Promise.all(employeePromises);
    
    return employees;
  } catch (error) {
    console.error('Error in searchAndGetEmployeeDetails:', error);
    throw error;
  }
};

export default {
  searchEmployees,
  getEmployeeDetails,
  searchAndGetEmployeeDetails
};