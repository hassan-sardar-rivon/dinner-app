/**
 * Department Logo Mapping
 * Maps department names to their logo URLs or paths
 * Update this mapping with actual department logo URLs
 */
const departmentLogos = {
    // Computer Science
    'computer science': '/logos/cs-logo.png',
    'cs': '/logos/cs-logo.png',
    'computer sciences': '/logos/cs-logo.png',
    
    // Electrical Engineering
    'electrical engineering': '/logos/ee-logo.png',
    'ee': '/logos/ee-logo.png',
    'electrical': '/logos/ee-logo.png',
    
    // Mechanical Engineering
    'mechanical engineering': '/logos/me-logo.png',
    'me': '/logos/me-logo.png',
    'mechanical': '/logos/me-logo.png',
    
    // Business Administration
    'business administration': '/logos/ba-logo.png',
    'ba': '/logos/ba-logo.png',
    'business': '/logos/ba-logo.png',
    'mba': '/logos/ba-logo.png',
    
    // Add more departments as needed
};

/**
 * Get department logo URL
 * @param {string} department - Department name
 * @returns {string} - Logo URL or default logo
 */
const getDepartmentLogo = (department) => {
    if (!department) {
        return '/logos/default-logo.png'; // Default logo
    }
    
    const departmentLower = department.toLowerCase().trim();
    
    // Check exact match first
    if (departmentLogos[departmentLower]) {
        return departmentLogos[departmentLower];
    }
    
    // Check partial match
    for (const [key, logo] of Object.entries(departmentLogos)) {
        if (departmentLower.includes(key) || key.includes(departmentLower)) {
            return logo;
        }
    }
    
    // Return default logo if no match found
    return '/logos/default-logo.png';
};

/**
 * Get department logo as base64 or URL
 * For now, returns a path that can be used with a public assets folder
 * In production, you might want to return actual image URLs or base64 data
 */
const getDepartmentLogoPath = (department) => {
    return getDepartmentLogo(department);
};

module.exports = {
    getDepartmentLogo,
    getDepartmentLogoPath,
    departmentLogos
};

