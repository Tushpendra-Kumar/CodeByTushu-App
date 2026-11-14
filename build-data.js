const fs = require('fs');
const path = require('path');

const masterDir = path.resolve(__dirname, '..', 'master-data-2026');
const monthFolders = fs.readdirSync(masterDir).filter(f => fs.statSync(path.join(masterDir, f)).isDirectory());

console.log('Found month folders:', monthFolders);

const allProblems = [];

monthFolders.forEach(folder => {
    const folderPath = path.join(masterDir, folder);
    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.json'));
    
    files.forEach(file => {
        try {
            const filePath = path.join(folderPath, file);
            const content = fs.readFileSync(filePath, 'utf-8');
            const item = JSON.parse(content);
            
            // Clean & structure the problem object
            const problem = {
                id: item.slug || path.basename(file, '.json'),
                slug: item.slug || path.basename(file, '.json'),
                problem_number: item.problem_number || null,
                problem_title: item.problem_title || 'LeetCode Problem',
                solution_date: item.solution_date || '',
                formatted_date: item.formatted_date || '',
                day_number: item.day_number || 1,
                month: item.month || folder,
                month_num: item.month_num || parseInt(folder.split('-')[0], 10),
                year: item.year || 2026,
                difficulty: item.difficulty || 'Medium',
                platform: item.platform || 'LeetCode',
                time_complexity: item.time_complexity || 'O(N)',
                space_complexity: item.space_complexity || 'O(1)',
                leetcode_url: item.leetcode_url || '',
                youtube_url: item.youtube_url || '',
                notes: item.notes || '',
                approach_summary: (item.description && item.description.approach_summary) || item.approach_summary || item.notes || 'Detailed optimal approach provided by CodeByTushu.',
                problem_summary: (item.description && item.description.problem_summary) || '',
                codes: item.codes || {}
            };
            
            allProblems.push(problem);
        } catch (err) {
            console.error(`Failed parsing ${folder}/${file}:`, err.message);
        }
    });
});

// Sort chronological by solution_date
allProblems.sort((a, b) => {
    if (a.solution_date && b.solution_date) {
        return a.solution_date.localeCompare(b.solution_date);
    }
    return (a.month_num - b.month_num) || (a.day_number - b.day_number);
});

console.log(`Successfully compiled ${allProblems.length} LeetCode problems!`);

const outputJsPath = path.resolve(__dirname, 'www', 'js', 'leetcode-data.js');
const jsContent = `/**
 * CodeByTushu Mobile App - Complete 2026 LeetCode Dataset
 * Auto-compiled from master-data-2026
 * Total solutions: ${allProblems.length}
 */
window.LEETCODE_DATA_2026 = ${JSON.stringify(allProblems, null, 2)};
`;

fs.writeFileSync(outputJsPath, jsContent, 'utf-8');
console.log(`Saved compiled LeetCode dataset to ${outputJsPath} (${(Buffer.byteLength(jsContent) / 1024 / 1024).toFixed(2)} MB)`);
