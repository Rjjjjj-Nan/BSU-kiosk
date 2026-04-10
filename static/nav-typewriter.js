// Navigation Button Typewriter Effect - Repeats Every 5 Seconds
document.addEventListener('DOMContentLoaded', () => {
    const speed = 50; // milliseconds per character
    const repeatInterval = 5000; // 5 seconds
    
    // Store original text for all elements
    const elementsToAnimate = [];
    const originalTexts = new Map();
    
    // Target 1: Bottom navigation labels
    const labels = document.querySelectorAll('.bottom-label');
    labels.forEach((label) => {
        elementsToAnimate.push(label);
        originalTexts.set(label, label.textContent);
    });
    
    // Target 2: Campus Navigation (map-title span)
    const mapTitle = document.querySelector('.map-title span');
    if (mapTitle) {
        elementsToAnimate.push(mapTitle);
        originalTexts.set(mapTitle, mapTitle.textContent);
    }
    
    function typeText(element, text) {
        element.textContent = '';
        let i = 0;
        
        const interval = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(interval);
            }
        }, speed);
    }
    
    function animateAllElements() {
        elementsToAnimate.forEach((element, index) => {
            setTimeout(() => {
                const originalText = originalTexts.get(element);
                if (originalText) {
                    typeText(element, originalText);
                }
            }, index * 150); // 150ms delay between each element
        });
    }
    
    // First animation on load
    animateAllElements();
    
    // Repeat every 5 seconds
    setInterval(() => {
        animateAllElements();
    }, repeatInterval);
});


