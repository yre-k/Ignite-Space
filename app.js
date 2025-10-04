let currentLayer = 'ndvi';
let currentStoryStep = 1;

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupLayerToggles();
    drawDataMap();
    drawRainfallChart();
    drawScoreGauge();
    animateStats();
    updateFarmScore();
    loadClimateMemory();
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setupLayerToggles() {
    const layerButtons = document.querySelectorAll('.layer-btn');

    layerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            layerButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });

            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            currentLayer = btn.dataset.layer;
            drawDataMap();
            updateInsights();
        });
    });
}

function drawDataMap() {
    const canvas = document.getElementById('dataMap');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const gridSize = 30;
    const cols = Math.floor(width / gridSize);
    const rows = Math.floor(height / gridSize);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = col * gridSize;
            const y = row * gridSize;

            let value;
            if (currentLayer === 'ndvi') {
                value = 0.4 + (Math.sin(col * 0.3) * Math.cos(row * 0.3) + 1) * 0.3;
            } else if (currentLayer === 'moisture') {
                value = 0.2 + (Math.cos(col * 0.25) * Math.sin(row * 0.25) + 1) * 0.4;
            } else if (currentLayer === 'temp') {
                value = 0.5 + (Math.sin(col * 0.2 + row * 0.2)) * 0.3;
            } else {
                value = 0.3 + Math.random() * 0.5;
            }

            const color = getColorForLayer(currentLayer, value);

            ctx.fillStyle = color;
            ctx.fillRect(x, y, gridSize - 2, gridSize - 2);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.strokeRect(x, y, gridSize - 2, gridSize - 2);
        }
    }

    canvas.addEventListener('mousemove', handleMapHover);
}

function getColorForLayer(layer, value) {
    const clamp = (v) => Math.max(0, Math.min(1, v));
    value = clamp(value);

    if (layer === 'ndvi') {
        const r = Math.floor((1 - value) * 200 + 50);
        const g = Math.floor(value * 200 + 50);
        const b = 50;
        return `rgba(${r}, ${g}, ${b}, 0.8)`;
    } else if (layer === 'moisture') {
        const r = Math.floor((1 - value) * 100);
        const g = Math.floor(150 + value * 50);
        const b = Math.floor(200 + value * 55);
        return `rgba(${r}, ${g}, ${b}, 0.8)`;
    } else if (layer === 'temp') {
        const r = Math.floor(200 + value * 55);
        const g = Math.floor((1 - value) * 150 + 50);
        const b = 50;
        return `rgba(${r}, ${g}, ${b}, 0.8)`;
    } else {
        const b = Math.floor(150 + value * 100);
        return `rgba(100, 150, ${b}, 0.8)`;
    }
}

function handleMapHover(e) {
    const canvas = e.target;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const tooltip = document.getElementById('mapTooltip');

    const ndviVal = (0.4 + (Math.sin(x * 0.01) * Math.cos(y * 0.01) + 1) * 0.3).toFixed(2);
    const moistureVal = Math.floor(20 + (Math.cos(x * 0.008) * Math.sin(y * 0.008) + 1) * 30);
    const tempVal = Math.floor(22 + (Math.sin(x * 0.006 + y * 0.006)) * 8);

    tooltip.innerHTML = `
        <strong>Field Coordinates: (${Math.floor(x)}, ${Math.floor(y)})</strong><br>
        NDVI: ${ndviVal}<br>
        Moisture: ${moistureVal}%<br>
        Temp: ${tempVal}°C
    `;

    tooltip.style.left = `${e.clientX - rect.left + 15}px`;
    tooltip.style.top = `${e.clientY - rect.top + 15}px`;
    tooltip.classList.add('visible');
}

function updateInsights() {
    let ndvi, moisture, temp, rainfall;

    if (currentLayer === 'ndvi') {
        ndvi = 0.75;
        moisture = 34;
        temp = 28;
        rainfall = 22;
    } else if (currentLayer === 'moisture') {
        ndvi = 0.68;
        moisture = 42;
        temp = 26;
        rainfall = 28;
    } else if (currentLayer === 'temp') {
        ndvi = 0.62;
        moisture = 28;
        temp = 33;
        rainfall = 15;
    } else {
        ndvi = 0.70;
        moisture = 38;
        temp = 27;
        rainfall = 35;
    }

    document.getElementById('ndviValue').textContent = ndvi.toFixed(2);
    document.getElementById('ndviBar').style.width = `${ndvi * 100}%`;
    document.getElementById('ndviDesc').textContent = ndvi > 0.7 ? 'Healthy vegetation detected' : ndvi > 0.5 ? 'Moderate vegetation health' : 'Vegetation stress detected';

    document.getElementById('moistureValue').textContent = `${moisture}%`;
    document.getElementById('moistureBar').style.width = `${moisture}%`;
    document.getElementById('moistureDesc').textContent = moisture > 40 ? 'Good moisture levels' : moisture > 25 ? 'Moderate moisture levels' : 'Low moisture - irrigation needed';

    document.getElementById('tempValue').textContent = `${temp}°C`;
    document.getElementById('tempBar').style.width = `${Math.min((temp / 45) * 100, 100)}%`;
    document.getElementById('tempDesc').textContent = temp < 30 ? 'Optimal temperature range' : temp < 35 ? 'Elevated temperature' : 'High temperature stress';

    document.getElementById('rainfallDesc').textContent = `${rainfall}mm total precipitation`;
}

function drawRainfallChart() {
    const canvas = document.getElementById('rainfallChart');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const rainfallData = [5, 8, 3, 12, 6, 10, 4];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const barWidth = width / rainfallData.length;
    const maxRainfall = Math.max(...rainfallData);

    rainfallData.forEach((rainfall, index) => {
        const barHeight = (rainfall / maxRainfall) * (height - 20);
        const x = index * barWidth;
        const y = height - barHeight;

        const gradient = ctx.createLinearGradient(0, y, 0, height);
        gradient.addColorStop(0, '#1e88e5');
        gradient.addColorStop(1, '#00d4ff');

        ctx.fillStyle = gradient;
        ctx.fillRect(x + 5, y, barWidth - 10, barHeight);

        ctx.fillStyle = '#b0bec5';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(days[index], x + barWidth / 2, height - 5);
    });
}

function calculateIrrigation() {
    const soilMoisture = parseFloat(document.getElementById('soilMoisture').value);
    const cropType = document.getElementById('cropType').value;
    const fieldSize = parseFloat(document.getElementById('fieldSize').value);
    const rainfall = parseFloat(document.getElementById('rainfallForecast').value);

    const cropWaterNeeds = {
        wheat: 35,
        corn: 45,
        rice: 60,
        cotton: 40,
        soybean: 38
    };

    const optimalMoisture = cropWaterNeeds[cropType];
    const moistureDeficit = Math.max(0, optimalMoisture - soilMoisture);
    const rainfallContribution = rainfall * 0.7;
    const netDeficit = Math.max(0, moistureDeficit - rainfallContribution);

    const waterNeeded = (netDeficit / 100) * fieldSize * 10000;
    const daysUntilIrrigation = Math.max(1, Math.floor((soilMoisture / optimalMoisture) * 7));
    const confidence = Math.min(95, 70 + (rainfallContribution > 0 ? 15 : 0) + (soilMoisture > 20 ? 10 : 0));

    const resultDiv = document.getElementById('irrigationResult');
    resultDiv.innerHTML = `
        <h4>Irrigation Schedule</h4>
        <p class="result-highlight">${daysUntilIrrigation} days until next irrigation</p>
        <p><strong>Water Required:</strong> ${waterNeeded.toLocaleString()} liters</p>
        <p><strong>Current Deficit:</strong> ${moistureDeficit.toFixed(1)}%</p>
        <p><strong>Rainfall Contribution:</strong> ${rainfallContribution.toFixed(1)}mm</p>
        <p><strong>Confidence Level:</strong> ${confidence}%</p>
        <p style="margin-top: 12px; padding: 12px; background: rgba(76, 175, 80, 0.1); border-radius: 6px;">
            <strong>Recommendation:</strong> ${netDeficit < 5 ? 'Monitor soil moisture. Irrigation not immediately required.' : netDeficit < 15 ? 'Schedule irrigation within the recommended timeframe.' : 'Priority irrigation needed. Critical moisture deficit detected.'}
        </p>
    `;
    resultDiv.classList.add('visible');

    saveToClimateMemory('irrigation', { soilMoisture, cropType, fieldSize, rainfall, result: daysUntilIrrigation });
}

function calculateYield() {
    const ndvi = parseFloat(document.getElementById('ndviTrend').value);
    const soilQuality = parseFloat(document.getElementById('soilQuality').value);
    const rainfall = parseFloat(document.getElementById('rainfallAvg').value);
    const cropType = document.getElementById('yieldCropType').value;

    const baseYields = {
        wheat: 4500,
        corn: 9500,
        rice: 6000,
        cotton: 2800,
        soybean: 3200
    };

    const baseYield = baseYields[cropType];
    const ndviMultiplier = 0.5 + (ndvi * 1.5);
    const soilMultiplier = 0.6 + (soilQuality / 10) * 0.8;
    const rainfallMultiplier = Math.min(1.2, 0.5 + (rainfall / 600) * 0.7);

    const estimatedYield = baseYield * ndviMultiplier * soilMultiplier * rainfallMultiplier;
    const pricePerKg = { wheat: 0.25, corn: 0.20, rice: 0.45, cotton: 1.80, soybean: 0.50 };
    const estimatedRevenue = estimatedYield * pricePerKg[cropType];

    const resultDiv = document.getElementById('yieldResult');
    resultDiv.innerHTML = `
        <h4>Yield Estimation</h4>
        <p class="result-highlight">${estimatedYield.toLocaleString()} kg/hectare</p>
        <p><strong>NDVI Factor:</strong> ${(ndviMultiplier * 100).toFixed(0)}%</p>
        <p><strong>Soil Quality Factor:</strong> ${(soilMultiplier * 100).toFixed(0)}%</p>
        <p><strong>Rainfall Factor:</strong> ${(rainfallMultiplier * 100).toFixed(0)}%</p>
        <p><strong>Estimated Revenue:</strong> $${estimatedRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })} per hectare</p>
        <p style="margin-top: 12px; padding: 12px; background: rgba(76, 175, 80, 0.1); border-radius: 6px;">
            <strong>Forecast:</strong> ${estimatedYield > baseYield ? 'Above average yield expected based on current conditions.' : 'Yield slightly below average. Consider optimization strategies.'}
        </p>
    `;
    resultDiv.classList.add('visible');

    saveToClimateMemory('yield', { ndvi, soilQuality, rainfall, cropType, result: estimatedYield });
}

function calculateDroughtRisk() {
    const currentNDVI = parseFloat(document.getElementById('currentNDVI').value);
    const historicalNDVI = parseFloat(document.getElementById('historicalNDVI').value);
    const currentMoisture = parseFloat(document.getElementById('currentMoisture').value);
    const historicalMoisture = parseFloat(document.getElementById('historicalMoisture').value);

    const ndviAnomaly = ((historicalNDVI - currentNDVI) / historicalNDVI) * 100;
    const moistureAnomaly = ((historicalMoisture - currentMoisture) / historicalMoisture) * 100;

    const droughtRisk = Math.min(100, Math.max(0, (ndviAnomaly * 0.4 + moistureAnomaly * 0.6)));

    let riskLevel, riskColor, advice;
    if (droughtRisk < 25) {
        riskLevel = 'Low';
        riskColor = '#4caf50';
        advice = 'No immediate drought risk detected. Continue regular monitoring.';
    } else if (droughtRisk < 50) {
        riskLevel = 'Moderate';
        riskColor = '#ffa726';
        advice = 'Moderate drought indicators. Prepare contingency irrigation plans.';
    } else if (droughtRisk < 75) {
        riskLevel = 'High';
        riskColor = '#ff7043';
        advice = 'High drought risk. Prioritize irrigation and water conservation measures.';
    } else {
        riskLevel = 'Critical';
        riskColor = '#ef5350';
        advice = 'Critical drought conditions. Immediate irrigation required. Consider crop protection strategies.';
    }

    const resultDiv = document.getElementById('droughtResult');
    resultDiv.innerHTML = `
        <h4>Drought Risk Assessment</h4>
        <p class="result-highlight" style="color: ${riskColor};">Risk Score: ${droughtRisk.toFixed(0)}/100</p>
        <p><strong>Risk Level:</strong> <span style="color: ${riskColor};">${riskLevel}</span></p>
        <p><strong>NDVI Anomaly:</strong> ${ndviAnomaly.toFixed(1)}%</p>
        <p><strong>Moisture Anomaly:</strong> ${moistureAnomaly.toFixed(1)}%</p>
        <div style="margin: 16px 0; height: 20px; background: rgba(255,255,255,0.1); border-radius: 10px; overflow: hidden;">
            <div style="width: ${droughtRisk}%; height: 100%; background: ${riskColor}; transition: width 0.5s ease;"></div>
        </div>
        <p style="margin-top: 12px; padding: 12px; background: rgba(239, 83, 80, 0.1); border-radius: 6px;">
            <strong>Advisory:</strong> ${advice}
        </p>
    `;
    resultDiv.classList.add('visible');

    saveToClimateMemory('drought', { currentNDVI, historicalNDVI, currentMoisture, historicalMoisture, result: droughtRisk });
}

function drawScoreGauge() {
    const canvas = document.getElementById('scoreGauge');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height - 30;
    const radius = Math.min(width, height) / 2 - 20;

    ctx.clearRect(0, 0, width, height);

    const startAngle = Math.PI;
    const endAngle = 2 * Math.PI;

    ctx.lineWidth = 25;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.stroke();

    const score = 76;
    const scoreAngle = startAngle + (endAngle - startAngle) * (score / 100);

    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#ef5350');
    gradient.addColorStop(0.5, '#ffa726');
    gradient.addColorStop(0.75, '#4caf50');
    gradient.addColorStop(1, '#00d4ff');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, scoreAngle);
    ctx.strokeStyle = gradient;
    ctx.stroke();
}

function updateFarmScore() {
    const ndviScore = 72;
    const moistureScore = 68;
    const tempScore = 85;
    const rainScore = 78;

    const totalScore = Math.round((ndviScore + moistureScore + tempScore + rainScore) / 4);

    document.getElementById('scoreValue').textContent = totalScore;
    document.getElementById('scoreNDVI').style.width = `${ndviScore}%`;
    document.getElementById('scoreNDVIVal').textContent = `${ndviScore}%`;
    document.getElementById('scoreMoisture').style.width = `${moistureScore}%`;
    document.getElementById('scoreMoistureVal').textContent = `${moistureScore}%`;
    document.getElementById('scoreTemp').style.width = `${tempScore}%`;
    document.getElementById('scoreTempVal').textContent = `${tempScore}%`;
    document.getElementById('scoreRain').style.width = `${rainScore}%`;
    document.getElementById('scoreRainVal').textContent = `${rainScore}%`;

    let recommendation;
    if (totalScore >= 80) {
        recommendation = `Score: ${totalScore} — Excellent. Farm conditions are optimal. Expect high yield. Continue current management practices.`;
    } else if (totalScore >= 60) {
        recommendation = `Score: ${totalScore} — Good. Maintain irrigation schedule. Expect moderate to high yield. Monitor NDVI for any vegetation stress signals.`;
    } else if (totalScore >= 40) {
        recommendation = `Score: ${totalScore} — Fair. Consider increasing irrigation frequency. Monitor drought indicators closely. Yield may be below average.`;
    } else {
        recommendation = `Score: ${totalScore} — Poor. Immediate action required. Critical irrigation needed. Drought stress detected. Implement emergency water management.`;
    }

    document.querySelector('#recommendationSummary p').textContent = recommendation;
}

function animateStats() {
    const statCards = document.querySelectorAll('.stat-value');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseFloat(entry.target.dataset.target);
                animateValue(entry.target, 0, target, 2000);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statCards.forEach(card => observer.observe(card));
}

function animateValue(element, start, end, duration) {
    const startTime = performance.now();
    const isDecimal = end % 1 !== 0;

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOutQuad = progress * (2 - progress);
        const current = start + (end - start) * easeOutQuad;

        element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = isDecimal ? end.toFixed(1) : end;
        }
    }

    requestAnimationFrame(update);
}

function startStoryMode() {
    document.getElementById('story').classList.remove('hidden');
    currentStoryStep = 1;
    updateStoryStep();
}

function closeStoryMode() {
    document.getElementById('story').classList.add('hidden');
}

function nextStoryStep() {
    if (currentStoryStep < 4) {
        currentStoryStep++;
        updateStoryStep();
    }
}

function previousStoryStep() {
    if (currentStoryStep > 1) {
        currentStoryStep--;
        updateStoryStep();
    }
}

function goToStoryStep(step) {
    currentStoryStep = step;
    updateStoryStep();
}

function updateStoryStep() {
    const steps = document.querySelectorAll('.story-step');
    const dots = document.querySelectorAll('.story-dot');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    steps.forEach((step, index) => {
        if (index + 1 === currentStoryStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });

    dots.forEach((dot, index) => {
        if (index + 1 === currentStoryStep) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });

    prevBtn.disabled = currentStoryStep === 1;
    nextBtn.disabled = currentStoryStep === 4;
}

function exportReport() {
    const report = {
        timestamp: new Date().toISOString(),
        farmHealthScore: 76,
        metrics: {
            ndvi: 0.72,
            soilMoisture: 34,
            surfaceTemp: 28,
            rainfall: 22
        },
        scores: {
            ndviTrend: 72,
            moistureStatus: 68,
            temperatureOptimality: 85,
            rainfallAdequacy: 78
        },
        recommendation: document.querySelector('#recommendationSummary p').textContent,
        dataSource: 'NASA SMAP, MODIS, GPM, Landsat',
        generatedBy: 'NASA Farm Navigators'
    };

    const jsonString = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `farm-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function saveToClimateMemory(type, data) {
    let memory = JSON.parse(localStorage.getItem('climateMemory') || '[]');

    memory.unshift({
        type,
        data,
        timestamp: new Date().toISOString()
    });

    memory = memory.slice(0, 3);

    localStorage.setItem('climateMemory', JSON.stringify(memory));
}

function loadClimateMemory() {
    const memory = JSON.parse(localStorage.getItem('climateMemory') || '[]');
    console.log('Climate Memory:', memory);
}
