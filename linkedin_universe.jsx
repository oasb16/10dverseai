import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';

// Mock LinkedIn data generator
const generateMockUser = (id) => {
  const titles = ['Software Engineer', 'Product Manager', 'Data Scientist', 'Designer', 'Marketing Lead', 'CEO', 'CTO', 'Consultant'];
  const companies = ['TechCorp', 'InnovateLabs', 'DataSystems', 'CloudWorks', 'AIVentures', 'StartupHub'];
  const industries = ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing'];
  
  // Calculate network circle (1st, 2nd, 3rd degree connections)
  const networkCircle = Math.random() < 0.3 ? 1 : Math.random() < 0.6 ? 2 : 3;
  
  // LinkedIn influence metrics
  const followers = Math.floor(Math.random() * 10000) + 100;
  const impressions = Math.floor(Math.random() * 50000) + 500;
  const reach = Math.floor(Math.random() * 20000) + 200;
  const posts = Math.floor(Math.random() * 100) + 10;
  const articles = Math.floor(Math.random() * 20);
  
  // Calculate radiance score (0-1 scale, normalized)
  const radianceScore = Math.min(
    (followers / 10000) * 0.3 +
    (impressions / 50000) * 0.25 +
    (reach / 20000) * 0.25 +
    (posts / 100) * 0.1 +
    (articles / 20) * 0.1,
    1
  );
  
  return {
    id,
    name: `User ${id}`,
    title: titles[Math.floor(Math.random() * titles.length)],
    company: companies[Math.floor(Math.random() * companies.length)],
    industry: industries[Math.floor(Math.random() * industries.length)],
    connections: Math.floor(Math.random() * 500) + 50,
    engagement: Math.random() * 100,
    jobLevel: Math.floor(Math.random() * 5) + 1,
    location: `City ${Math.floor(Math.random() * 10)}`,
    skills: Math.floor(Math.random() * 20) + 5,
    networkCircle,
    followers,
    impressions,
    reach,
    posts,
    articles,
    radianceScore
  };
};

// Generate mock jobs
const generateMockJobs = () => {
  const jobTitles = [
    'Senior Software Engineer', 'Product Manager', 'Data Scientist',
    'UX Designer', 'DevOps Engineer', 'Machine Learning Engineer',
    'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'Engineering Manager', 'Technical Lead', 'Solutions Architect'
  ];
  
  const companies = ['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Microsoft', 'Tesla', 'SpaceX', 'OpenAI', 'Anthropic'];
  const locations = ['San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Austin, TX', 'Boston, MA', 'Remote'];
  
  const allSkills = [
    'React', 'Python', 'TypeScript', 'Node.js', 'AWS', 'Docker', 
    'Kubernetes', 'GraphQL', 'MongoDB', 'PostgreSQL', 'Machine Learning',
    'System Design', 'Agile', 'Leadership', 'Communication', 'Problem Solving',
    'Data Structures', 'Algorithms', 'CI/CD', 'Microservices'
  ];

  const teams = [
    'Platform Engineering', 'AI Research', 'Product Infrastructure',
    'Cloud Services', 'Mobile Apps', 'Developer Tools', 'Security',
    'Data Platform', 'Search & Discovery', 'Payments'
  ];

  const hiringManagers = [
    'Sarah Chen', 'Michael Rodriguez', 'Emily Watson', 'David Kim',
    'Jessica Taylor', 'Robert Martinez', 'Amanda Lee', 'Christopher Brown'
  ];

  const recruiters = [
    'Alex Johnson', 'Maria Garcia', 'James Wilson', 'Lisa Anderson',
    'Kevin Chen', 'Rachel Green', 'Tom Baker', 'Sophie Miller'
  ];
  
  return Array.from({ length: 15 }, (_, i) => {
    const daysOld = Math.floor(Math.random() * 30);
    const applicantCount = Math.floor(Math.random() * 200) + 10;
    const company = companies[Math.floor(Math.random() * companies.length)];
    
    // Required skills for the job
    const requiredSkillsCount = Math.floor(Math.random() * 5) + 3;
    const requiredSkills = [];
    const tempSkills = [...allSkills];
    for (let j = 0; j < requiredSkillsCount; j++) {
      const idx = Math.floor(Math.random() * tempSkills.length);
      requiredSkills.push(tempSkills[idx]);
      tempSkills.splice(idx, 1);
    }

    // Network connections needed
    const requiredConnectionsMin = Math.floor(Math.random() * 300) + 100;
    const requiredConnectionsIdeal = requiredConnectionsMin + Math.floor(Math.random() * 200) + 100;

    // Company hierarchy
    const ceo = `${company} CEO`;
    const team = teams[Math.floor(Math.random() * teams.length)];
    const hiringManager = hiringManagers[Math.floor(Math.random() * hiringManagers.length)];
    const recruiterList = [
      recruiters[Math.floor(Math.random() * recruiters.length)],
      recruiters[Math.floor(Math.random() * recruiters.length)]
    ];

    return {
      id: `job-${i}`,
      title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
      company,
      location: locations[Math.floor(Math.random() * locations.length)],
      salary: `$${Math.floor(Math.random() * 150 + 100)}k - $${Math.floor(Math.random() * 100 + 200)}k`,
      daysOld,
      applicantCount,
      brightness: Math.max(0.2, 1 - (daysOld / 30)), // Fades over 30 days
      description: 'Join our team and make an impact on millions of users worldwide. We are looking for passionate individuals who want to push the boundaries of technology.',
      type: Math.random() > 0.5 ? 'Full-time' : 'Contract',
      requiredSkills,
      requiredConnectionsMin,
      requiredConnectionsIdeal,
      experienceYears: Math.floor(Math.random() * 5) + 2,
      
      // Company hierarchy
      ceo,
      team,
      hiringManager,
      recruiters: recruiterList,
      
      // Galaxy position for company (consistent per company)
      galaxyAngle: (companies.indexOf(company) / companies.length) * Math.PI * 2,
      galaxyDistance: 100 + (companies.indexOf(company) * 10)
    };
  });
};

const LinkedInUniverse = () => {
  const [viewMode, setViewMode] = useState('fpov'); // fpov, eagle, static
  const [heatmapMode, setHeatmapMode] = useState('connections'); // connections, jobs, engagement
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobList, setShowJobList] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [chasingJob, setChasingJob] = useState(null);
  const [showJobPath, setShowJobPath] = useState(false);
  const [userSkills, setUserSkills] = useState([
    'React', 'JavaScript', 'Node.js', 'Python', 'AWS', 'MongoDB'
  ]); // Mock user skills
  
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const planetGroupRef = useRef(null);
  const meteoritesRef = useRef([]);
  const galaxiesRef = useRef({});
  const jobPathRef = useRef(null);
  const animationRef = useRef(null);
  const controlsRef = useRef({
    mouseX: 0,
    mouseY: 0,
    targetX: 0,
    targetY: 0,
    zoom: 50,
    targetZoom: 50,
    cameraTargetX: 0,
    cameraTargetY: 0,
    cameraTargetZ: 50,
    isChasing: false
  });

  // Generate mock network data
  const networkData = useMemo(() => {
    const mainUser = generateMockUser(0);
    mainUser.name = username || 'You';
    mainUser.isMain = true;
    mainUser.radianceScore = 1; // Main user always has max radiance
    
    const connections = Array.from({ length: 50 }, (_, i) => generateMockUser(i + 1));
    
    return { mainUser, connections };
  }, [username]);

  // Generate job data
  const jobData = useMemo(() => generateMockJobs(), []);

  // Get color based on heatmap mode
  const getHeatmapColor = (user) => {
    let value;
    switch (heatmapMode) {
      case 'connections':
        value = user.connections / 500;
        break;
      case 'jobs':
        value = user.jobLevel / 5;
        break;
      case 'engagement':
        value = user.engagement / 100;
        break;
      default:
        value = 0.5;
    }
    
    // Color gradient from blue (low) to red (high)
    const hue = (1 - value) * 240; // 240 is blue, 0 is red
    return new THREE.Color(`hsl(${hue}, 85%, 60%)`);
  };

  // Initialize Three.js scene
  useEffect(() => {
    if (!canvasRef.current || !isAuthenticated) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000508);
    scene.fog = new THREE.Fog(0x000508, 30, 120);
    
    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 50;
    
    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;

    // Starfield background
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 2000;
    const starPositions = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 200;
      starPositions[i + 1] = (Math.random() - 0.5) * 200;
      starPositions[i + 2] = (Math.random() - 0.5) * 200;
    }
    
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.5,
      transparent: true,
      opacity: 0.8
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Planet group
    const planetGroup = new THREE.Group();
    planetGroupRef.current = planetGroup;
    scene.add(planetGroup);

    // Create main user (sun)
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      emissive: 0xffd700,
      emissiveIntensity: 0.5
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.userData = networkData.mainUser;
    planetGroup.add(sun);

    // Add sun glow
    const glowGeometry = new THREE.SphereGeometry(2.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    planetGroup.add(glow);

    // Create connection planets
    networkData.connections.forEach((user, index) => {
      const angle = (index / networkData.connections.length) * Math.PI * 2;
      
      // Distance based on network circle (1st, 2nd, 3rd degree)
      const baseRadius = user.networkCircle === 1 ? 15 : user.networkCircle === 2 ? 25 : 35;
      const radiusVariation = (user.connections / 500) * 5;
      const radius = baseRadius + radiusVariation;
      
      const orbitSpeed = 0.1 + Math.random() * 0.2;
      
      // Size and brightness based on radiance score
      const baseSize = 0.3 + (user.radianceScore * 1.2); // 0.3 to 1.5
      const geometry = new THREE.SphereGeometry(baseSize, 16, 16);
      
      // Material with radiance-based emissive intensity
      const baseColor = getHeatmapColor(user);
      const material = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.2 + (user.radianceScore * 0.6), // 0.2 to 0.8
        metalness: 0.5,
        roughness: 0.5
      });
      
      const planet = new THREE.Mesh(geometry, material);
      planet.position.x = Math.cos(angle) * radius;
      planet.position.y = (Math.random() - 0.5) * 5;
      planet.position.z = Math.sin(angle) * radius;
      planet.userData = { ...user, angle, radius, orbitSpeed };
      
      planetGroup.add(planet);

      // Add glow for high radiance users (>0.6)
      if (user.radianceScore > 0.6) {
        const glowSize = baseSize * 1.5;
        const glowGeometry = new THREE.SphereGeometry(glowSize, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: user.radianceScore * 0.3
        });
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.position.copy(planet.position);
        glowMesh.userData = { parentPlanet: planet, isGlow: true };
        planetGroup.add(glowMesh);
      }

      // Orbit line with opacity based on network circle
      const orbitOpacity = user.networkCircle === 1 ? 0.3 : user.networkCircle === 2 ? 0.15 : 0.08;
      const orbitPoints = [];
      for (let i = 0; i <= 64; i++) {
        const orbitAngle = (i / 64) * Math.PI * 2;
        orbitPoints.push(new THREE.Vector3(
          Math.cos(orbitAngle) * radius,
          planet.position.y,
          Math.sin(orbitAngle) * radius
        ));
      }
      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x1a4d7a,
        transparent: true,
        opacity: orbitOpacity
      });
      const orbit = new THREE.Line(orbitGeometry, orbitMaterial);
      planetGroup.add(orbit);
    });

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);

    // Point light from sun
    const pointLight = new THREE.PointLight(0xffd700, 1, 100);
    scene.add(pointLight);

    // Create company galaxies (far away)
    const createCompanyGalaxies = () => {
      const companies = ['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Microsoft', 'Tesla', 'SpaceX', 'OpenAI', 'Anthropic'];
      
      companies.forEach((company, idx) => {
        const galaxyGroup = new THREE.Group();
        const angle = (idx / companies.length) * Math.PI * 2;
        const distance = 100 + (idx * 10);
        
        galaxyGroup.position.x = Math.cos(angle) * distance;
        galaxyGroup.position.y = (Math.random() - 0.5) * 20;
        galaxyGroup.position.z = Math.sin(angle) * distance;

        // CEO - Black hole (dark sphere with accretion disk)
        const blackHoleGeometry = new THREE.SphereGeometry(2, 32, 32);
        const blackHoleMaterial = new THREE.MeshBasicMaterial({
          color: 0x000000,
          emissive: 0x1a0033,
          emissiveIntensity: 0.8
        });
        const blackHole = new THREE.Mesh(blackHoleGeometry, blackHoleMaterial);
        blackHole.userData = { type: 'ceo', company, name: `${company} CEO` };
        galaxyGroup.add(blackHole);

        // Accretion disk around black hole
        const diskGeometry = new THREE.RingGeometry(2.5, 4, 32);
        const diskMaterial = new THREE.MeshBasicMaterial({
          color: 0x6600cc,
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide
        });
        const disk = new THREE.Mesh(diskGeometry, diskMaterial);
        disk.rotation.x = Math.PI / 2;
        galaxyGroup.add(disk);

        // Teams as solar systems - each with a sun (hiring manager)
        const teamCount = Math.floor(Math.random() * 3) + 2;
        for (let t = 0; t < teamCount; t++) {
          const teamAngle = (t / teamCount) * Math.PI * 2;
          const teamDistance = 8 + t * 4;
          
          // Hiring Manager - Sun-like star
          const sunGeometry = new THREE.SphereGeometry(0.8, 16, 16);
          const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            emissive: 0xffa500,
            emissiveIntensity: 0.7
          });
          const sun = new THREE.Mesh(sunGeometry, sunMaterial);
          sun.position.x = Math.cos(teamAngle) * teamDistance;
          sun.position.z = Math.sin(teamAngle) * teamDistance;
          sun.userData = { 
            type: 'hiringManager', 
            company,
            name: `Hiring Manager ${t + 1}`,
            team: `Team ${t + 1}`
          };
          galaxyGroup.add(sun);

          // Recruiters as moons around hiring manager
          const recruiterCount = 2;
          for (let r = 0; r < recruiterCount; r++) {
            const moonAngle = (r / recruiterCount) * Math.PI * 2;
            const moonDistance = 1.5;
            
            const moonGeometry = new THREE.SphereGeometry(0.3, 12, 12);
            const moonMaterial = new THREE.MeshStandardMaterial({
              color: 0x88ccff,
              emissive: 0x4488cc,
              emissiveIntensity: 0.3
            });
            const moon = new THREE.Mesh(moonGeometry, moonMaterial);
            moon.position.x = sun.position.x + Math.cos(moonAngle) * moonDistance;
            moon.position.z = sun.position.z + Math.sin(moonAngle) * moonDistance;
            moon.userData = { 
              type: 'recruiter', 
              company,
              name: `Recruiter ${r + 1}`,
              parentSun: sun
            };
            galaxyGroup.add(moon);
          }
        }

        // Store galaxy reference
        galaxiesRef.current[company] = galaxyGroup;
        scene.add(galaxyGroup);
      });
    };

    createCompanyGalaxies();

    // Function to create job path visualization
    const createJobPath = (job, userPosition = new THREE.Vector3(0, 0, 0)) => {
      // Clear existing path
      if (jobPathRef.current) {
        scene.remove(jobPathRef.current);
      }

      const pathGroup = new THREE.Group();
      jobPathRef.current = pathGroup;

      // Get galaxy position
      const galaxy = galaxiesRef.current[job.company];
      if (!galaxy) return;

      const galaxyPosition = galaxy.position;

      // Create arrow path from user to job galaxy
      const direction = new THREE.Vector3()
        .subVectors(galaxyPosition, userPosition)
        .normalize();
      
      const distance = userPosition.distanceTo(galaxyPosition);
      const arrowLength = distance * 0.8;

      // Create arrow helper
      const arrowHelper = new THREE.ArrowHelper(
        direction,
        userPosition,
        arrowLength,
        0x00ff88,
        arrowLength * 0.1,
        arrowLength * 0.05
      );
      pathGroup.add(arrowHelper);

      // Add waypoint markers along the path
      const waypointCount = 5;
      for (let i = 1; i <= waypointCount; i++) {
        const t = i / (waypointCount + 1);
        const waypointPos = new THREE.Vector3().lerpVectors(userPosition, galaxyPosition, t);
        
        const markerGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({
          color: 0x00ff88,
          transparent: true,
          opacity: 0.6
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.copy(waypointPos);
        pathGroup.add(marker);

        // Pulse animation will be added in animate loop
        marker.userData = { 
          isPulse: true, 
          baseScale: 1,
          pulseOffset: i * 0.2 
        };
      }

      scene.add(pathGroup);
    };

    // Function to create job meteorite
    const createJobMeteorite = (job) => {
      // Clear existing meteorites
      meteoritesRef.current.forEach(m => {
        planetGroup.remove(m.mesh);
        if (m.trail) planetGroup.remove(m.trail);
        if (m.glow) planetGroup.remove(m.glow);
      });
      meteoritesRef.current = [];

      // Get galaxy position for the company
      const galaxy = galaxiesRef.current[job.company];
      if (!galaxy) return;

      const galaxyPos = galaxy.position;
      
      // Meteorite starts near the galaxy and travels through network
      const meteoriteGeometry = new THREE.DodecahedronGeometry(0.8, 0);
      const meteoriteMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.1, 0.8, 0.4 + job.brightness * 0.3),
        emissive: new THREE.Color().setHSL(0.1, 0.9, 0.5),
        emissiveIntensity: job.brightness * 1.5,
        metalness: 0.7,
        roughness: 0.3
      });
      
      const meteorite = new THREE.Mesh(meteoriteGeometry, meteoriteMaterial);
      meteorite.position.copy(galaxyPos);
      meteorite.position.x += (Math.random() - 0.5) * 10;
      meteorite.position.y += (Math.random() - 0.5) * 10;
      meteorite.position.z += (Math.random() - 0.5) * 10;
      
      meteorite.userData = { 
        ...job, 
        isMeteorite: true,
        startPos: meteorite.position.clone(),
        galaxyPos: galaxyPos.clone(),
        travelProgress: 0,
        speed: 0.002 + (job.brightness * 0.003)
      };
      
      planetGroup.add(meteorite);

      // Glow effect
      const glowGeometry = new THREE.SphereGeometry(1.2, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(0.1, 0.9, 0.6),
        transparent: true,
        opacity: job.brightness * 0.4
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.copy(meteorite.position);
      glow.userData = { parentMeteorite: meteorite };
      planetGroup.add(glow);

      // Trail particles
      const trailGeometry = new THREE.BufferGeometry();
      const trailCount = 30;
      const trailPositions = new Float32Array(trailCount * 3);
      for (let i = 0; i < trailCount * 3; i += 3) {
        trailPositions[i] = meteorite.position.x;
        trailPositions[i + 1] = meteorite.position.y;
        trailPositions[i + 2] = meteorite.position.z;
      }
      trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      const trailMaterial = new THREE.PointsMaterial({
        color: new THREE.Color().setHSL(0.1, 0.8, 0.6),
        size: 0.3,
        transparent: true,
        opacity: job.brightness * 0.6
      });
      const trail = new THREE.Points(trailGeometry, trailMaterial);
      planetGroup.add(trail);

      meteoritesRef.current.push({ 
        mesh: meteorite, 
        glow, 
        trail,
        trailPositions: []
      });
    };

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Mouse movement
    const handleMouseMove = (event) => {
      controlsRef.current.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      controlsRef.current.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Mouse wheel zoom
    const handleWheel = (event) => {
      event.preventDefault();
      controlsRef.current.zoom += event.deltaY * 0.01;
      controlsRef.current.zoom = Math.max(20, Math.min(80, controlsRef.current.zoom));
    };
    canvasRef.current.addEventListener('wheel', handleWheel, { passive: false });

    // Click detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    const handleClick = (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(
        planetGroup.children.filter(obj => obj.type === 'Mesh' && !obj.userData.isGlow && !obj.userData.parentMeteorite)
      );
      
      if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.isMeteorite) {
          setSelectedJob(userData);
        } else {
          setSelectedUser(userData);
        }
      }
    };
    window.addEventListener('click', handleClick);

    // Expose createJobMeteorite function
    window.createJobMeteorite = createJobMeteorite;
    window.createJobPath = createJobPath;

    // Animation loop
    let time = 0;
    const animate = () => {
      time += 0.01;
      
      // Smooth camera movement
      controlsRef.current.mouseX += (controlsRef.current.targetX - controlsRef.current.mouseX) * 0.05;
      controlsRef.current.mouseY += (controlsRef.current.targetY - controlsRef.current.mouseY) * 0.05;
      controlsRef.current.zoom += (controlsRef.current.targetZoom - controlsRef.current.zoom) * 0.05;

      // Update camera based on view mode
      if (controlsRef.current.isChasing && meteoritesRef.current.length > 0) {
        // Chase mode - follow the meteorite
        const meteorite = meteoritesRef.current[0].mesh;
        const offset = new THREE.Vector3(10, 8, 10);
        
        controlsRef.current.cameraTargetX = meteorite.position.x + offset.x;
        controlsRef.current.cameraTargetY = meteorite.position.y + offset.y;
        controlsRef.current.cameraTargetZ = meteorite.position.z + offset.z;
        
        camera.position.x += (controlsRef.current.cameraTargetX - camera.position.x) * 0.05;
        camera.position.y += (controlsRef.current.cameraTargetY - camera.position.y) * 0.05;
        camera.position.z += (controlsRef.current.cameraTargetZ - camera.position.z) * 0.05;
        camera.lookAt(meteorite.position);
      } else if (viewMode === 'fpov') {
        camera.position.x = controlsRef.current.mouseX * 10;
        camera.position.y = -controlsRef.current.mouseY * 10;
        camera.position.z = controlsRef.current.zoom;
        camera.lookAt(0, 0, 0);
      } else if (viewMode === 'eagle') {
        camera.position.x = Math.sin(time * 0.5) * 60;
        camera.position.y = 40;
        camera.position.z = Math.cos(time * 0.5) * 60;
        camera.lookAt(0, 0, 0);
      } else if (viewMode === 'static') {
        // Static view - birds eye view showing all planets equally
        camera.position.set(0, 80, 0);
        camera.lookAt(0, 0, 0);
        camera.rotation.z = time * 0.1; // Slow rotation for dynamic feel
      }

      // Rotate planets in orbits
      planetGroup.children.forEach((child) => {
        if (child.type === 'Mesh' && child.userData.angle !== undefined && !child.userData.isMeteorite) {
          child.userData.angle += child.userData.orbitSpeed * 0.01;
          child.position.x = Math.cos(child.userData.angle) * child.userData.radius;
          child.position.z = Math.sin(child.userData.angle) * child.userData.radius;
          
          // Update color based on heatmap
          if (child.material.color) {
            const newColor = getHeatmapColor(child.userData);
            child.material.color.copy(newColor);
            child.material.emissive.copy(newColor);
          }
        }
        
        // Update glow positions
        if (child.userData.parentPlanet) {
          child.position.copy(child.userData.parentPlanet.position);
        }
      });

      // Update meteorites - travel through planetary systems
      meteoritesRef.current.forEach(({ mesh, glow, trail, trailPositions }) => {
        if (mesh.userData.isMeteorite) {
          // Interpolate from galaxy to network center, passing through planets
          mesh.userData.travelProgress += mesh.userData.speed;
          
          if (mesh.userData.travelProgress < 1) {
            // Smooth path using quadratic bezier curve
            const t = mesh.userData.travelProgress;
            const startPos = mesh.userData.startPos;
            const endPos = new THREE.Vector3(0, 0, 0); // Center of network
            
            // Control point creates a curved path
            const controlPoint = new THREE.Vector3(
              (startPos.x + endPos.x) / 2,
              Math.max(startPos.y, endPos.y) + 15,
              (startPos.z + endPos.z) / 2
            );
            
            // Quadratic bezier interpolation
            const oneMinusT = 1 - t;
            mesh.position.x = oneMinusT * oneMinusT * startPos.x + 
                             2 * oneMinusT * t * controlPoint.x + 
                             t * t * endPos.x;
            mesh.position.y = oneMinusT * oneMinusT * startPos.y + 
                             2 * oneMinusT * t * controlPoint.y + 
                             t * t * endPos.y;
            mesh.position.z = oneMinusT * oneMinusT * startPos.z + 
                             2 * oneMinusT * t * controlPoint.z + 
                             t * t * endPos.z;
            
            // Rotate meteorite
            mesh.rotation.x += 0.02;
            mesh.rotation.y += 0.03;
            
            // Update glow
            glow.position.copy(mesh.position);
            glow.rotation.x += 0.01;
            glow.rotation.y -= 0.02;
            
            // Pulse glow based on travel progress
            const pulseFactor = 1 + Math.sin(time * 5) * 0.2;
            glow.scale.setScalar(pulseFactor);
            
            // Update trail
            trailPositions.push({
              x: mesh.position.x,
              y: mesh.position.y,
              z: mesh.position.z
            });
            
            if (trailPositions.length > 30) {
              trailPositions.shift();
            }
            
            const positions = trail.geometry.attributes.position.array;
            trailPositions.forEach((pos, i) => {
              positions[i * 3] = pos.x;
              positions[i * 3 + 1] = pos.y;
              positions[i * 3 + 2] = pos.z;
            });
            trail.geometry.attributes.position.needsUpdate = true;
          }
        }
      });

      // Animate company galaxies - rotate recruiters around hiring managers
      Object.values(galaxiesRef.current).forEach(galaxy => {
        galaxy.children.forEach(child => {
          if (child.userData.type === 'recruiter' && child.userData.parentSun) {
            const sun = child.userData.parentSun;
            const currentAngle = Math.atan2(
              child.position.z - sun.position.z,
              child.position.x - sun.position.x
            );
            const newAngle = currentAngle + 0.02;
            const distance = 1.5;
            
            child.position.x = sun.position.x + Math.cos(newAngle) * distance;
            child.position.z = sun.position.z + Math.sin(newAngle) * distance;
          }
        });
        
        // Rotate accretion disk
        const disk = galaxy.children.find(c => c.geometry?.type === 'RingGeometry');
        if (disk) {
          disk.rotation.z += 0.005;
        }
      });

      // Animate path waypoint markers
      if (jobPathRef.current) {
        jobPathRef.current.children.forEach(child => {
          if (child.userData.isPulse) {
            const pulse = 1 + Math.sin(time * 3 + child.userData.pulseOffset * Math.PI) * 0.3;
            child.scale.setScalar(child.userData.baseScale * pulse);
          }
        });
      }

      // Rotate starfield slowly
      stars.rotation.y += 0.0001;

      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      if (canvasRef.current) {
        canvasRef.current.removeEventListener('wheel', handleWheel);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (jobPathRef.current) {
        scene.remove(jobPathRef.current);
      }
      renderer.dispose();
    };
  }, [isAuthenticated, viewMode, heatmapMode, networkData, chasingJob]);

  // Handle job selection to create meteorite
  useEffect(() => {
    if (selectedJob && window.createJobMeteorite) {
      window.createJobMeteorite(selectedJob);
      if (window.createJobPath) {
        window.createJobPath(selectedJob);
      }
    }
  }, [selectedJob]);

  // Handle chase mode
  useEffect(() => {
    if (chasingJob) {
      controlsRef.current.isChasing = true;
      controlsRef.current.targetZoom = 30;
      setShowJobPath(true);
      if (window.createJobPath) {
        window.createJobPath(chasingJob);
      }
    } else {
      controlsRef.current.isChasing = false;
      controlsRef.current.targetZoom = 50;
      setShowJobPath(false);
    }
  }, [chasingJob]);

  // Calculate missing requirements
  const getMissingRequirements = (job) => {
    if (!job) return null;
    
    const missingSkills = job.requiredSkills.filter(skill => !userSkills.includes(skill));
    const connectionGap = Math.max(0, job.requiredConnectionsMin - networkData.mainUser.connections);
    const networkStrength = Math.min(100, (networkData.mainUser.connections / job.requiredConnectionsIdeal) * 100);
    
    return {
      missingSkills,
      hasAllSkills: missingSkills.length === 0,
      connectionGap,
      networkStrength: networkStrength.toFixed(0),
      meetsMinConnections: connectionGap === 0
    };
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <div style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0f1428 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '"Space Mono", monospace',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Animated background grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(52, 152, 219, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(52, 152, 219, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          animation: 'gridMove 20s linear infinite'
        }} />
        
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Orbitron:wght@400;700;900&display=swap');
          
          @keyframes gridMove {
            0% { transform: translate(0, 0); }
            100% { transform: translate(50px, 50px); }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 0.6; }
            50% { opacity: 1; }
          }
          
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .login-card {
            animation: slideIn 0.8s ease-out;
          }
          
          .orbit-ring {
            animation: float 4s ease-in-out infinite;
          }
          
          .star {
            position: absolute;
            background: white;
            border-radius: 50%;
            animation: pulse 3s ease-in-out infinite;
          }
        `}</style>

        {/* Floating stars */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animationDelay: Math.random() * 3 + 's'
            }}
          />
        ))}

        <div className="login-card" style={{
          background: 'rgba(15, 20, 40, 0.85)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(52, 152, 219, 0.3)',
          borderRadius: '20px',
          padding: '60px',
          maxWidth: '500px',
          width: '90%',
          boxShadow: '0 30px 60px rgba(0, 0, 0, 0.5), 0 0 100px rgba(52, 152, 219, 0.1)',
          position: 'relative',
          zIndex: 1
        }}>
          {/* Decorative orbit ring */}
          <div className="orbit-ring" style={{
            position: 'absolute',
            top: '-40px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '80px',
            height: '80px',
            border: '3px solid rgba(52, 152, 219, 0.5)',
            borderRadius: '50%',
            borderTopColor: '#3498db',
            background: 'radial-gradient(circle, rgba(52, 152, 219, 0.2) 0%, transparent 70%)'
          }} />

          <h1 style={{
            fontFamily: '"Orbitron", sans-serif',
            fontSize: '42px',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #3498db 0%, #2ecc71 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px',
            textAlign: 'center',
            letterSpacing: '2px',
            textTransform: 'uppercase'
          }}>
            UNIVERSE
          </h1>
          
          <p style={{
            color: 'rgba(255, 255, 255, 0.6)',
            textAlign: 'center',
            marginBottom: '40px',
            fontSize: '14px',
            letterSpacing: '3px',
            textTransform: 'uppercase'
          }}>
            LinkedIn Network Visualization
          </p>

          <div style={{ marginBottom: '25px' }}>
            <label style={{
              display: 'block',
              color: '#3498db',
              marginBottom: '10px',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontWeight: 700
            }}>
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              style={{
                width: '100%',
                padding: '15px',
                background: 'rgba(52, 152, 219, 0.1)',
                border: '1px solid rgba(52, 152, 219, 0.3)',
                borderRadius: '10px',
                color: 'white',
                fontSize: '16px',
                outline: 'none',
                transition: 'all 0.3s ease',
                fontFamily: '"Space Mono", monospace'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3498db';
                e.target.style.background = 'rgba(52, 152, 219, 0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(52, 152, 219, 0.3)';
                e.target.style.background = 'rgba(52, 152, 219, 0.1)';
              }}
            />
          </div>

          <button
            onClick={() => username && setIsAuthenticated(true)}
            disabled={!username}
            style={{
              width: '100%',
              padding: '18px',
              background: username ? 'linear-gradient(135deg, #3498db 0%, #2ecc71 100%)' : 'rgba(52, 152, 219, 0.2)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              fontSize: '16px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '2px',
              cursor: username ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease',
              fontFamily: '"Orbitron", sans-serif',
              boxShadow: username ? '0 10px 30px rgba(52, 152, 219, 0.3)' : 'none'
            }}
            onMouseEnter={(e) => {
              if (username) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 15px 40px rgba(52, 152, 219, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = username ? '0 10px 30px rgba(52, 152, 219, 0.3)' : 'none';
            }}
          >
            Enter Universe
          </button>

          <p style={{
            marginTop: '30px',
            color: 'rgba(255, 255, 255, 0.4)',
            fontSize: '11px',
            textAlign: 'center',
            lineHeight: 1.6
          }}>
            Explore your professional network as an interactive 3D planetary system.
            Discover connections, insights, and opportunities in a whole new dimension.
          </p>
        </div>
      </div>
    );
  }

  // Main universe view
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      overflow: 'hidden',
      fontFamily: '"Space Mono", monospace',
      position: 'relative',
      background: '#000508'
    }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />

      {/* Top control panel */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '15px',
        background: 'rgba(10, 14, 39, 0.8)',
        backdropFilter: 'blur(10px)',
        padding: '15px 25px',
        borderRadius: '50px',
        border: '1px solid rgba(52, 152, 219, 0.3)',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
        zIndex: 100
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['fpov', 'eagle', 'static'].map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: '10px 20px',
                background: viewMode === mode 
                  ? 'linear-gradient(135deg, #3498db 0%, #2ecc71 100%)' 
                  : 'rgba(52, 152, 219, 0.1)',
                border: `1px solid ${viewMode === mode ? '#3498db' : 'rgba(52, 152, 219, 0.3)'}`,
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                transition: 'all 0.3s ease',
                fontFamily: '"Space Mono", monospace'
              }}
              onMouseEnter={(e) => {
                if (viewMode !== mode) {
                  e.target.style.background = 'rgba(52, 152, 219, 0.2)';
                }
              }}
              onMouseLeave={(e) => {
                if (viewMode !== mode) {
                  e.target.style.background = 'rgba(52, 152, 219, 0.1)';
                }
              }}
            >
              {mode === 'fpov' ? '🎯 FPV' : mode === 'eagle' ? '🦅 Eagle' : '🔒 Static'}
            </button>
          ))}
        </div>

        <div style={{ 
          width: '1px', 
          background: 'rgba(52, 152, 219, 0.3)',
          margin: '0 5px'
        }} />

        <div style={{ display: 'flex', gap: '8px' }}>
          {['connections', 'jobs', 'engagement'].map(mode => (
            <button
              key={mode}
              onClick={() => setHeatmapMode(mode)}
              style={{
                padding: '10px 20px',
                background: heatmapMode === mode 
                  ? 'linear-gradient(135deg, #e74c3c 0%, #f39c12 100%)' 
                  : 'rgba(231, 76, 60, 0.1)',
                border: `1px solid ${heatmapMode === mode ? '#e74c3c' : 'rgba(231, 76, 60, 0.3)'}`,
                borderRadius: '20px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
                transition: 'all 0.3s ease',
                fontFamily: '"Space Mono", monospace'
              }}
              onMouseEnter={(e) => {
                if (heatmapMode !== mode) {
                  e.target.style.background = 'rgba(231, 76, 60, 0.2)';
                }
              }}
              onMouseLeave={(e) => {
                if (heatmapMode !== mode) {
                  e.target.style.background = 'rgba(231, 76, 60, 0.1)';
                }
              }}
            >
              {mode === 'connections' ? '🔗 Network' : mode === 'jobs' ? '💼 Career' : '📊 Activity'}
            </button>
          ))}
        </div>
      </div>

      {/* User info panel */}
      {selectedUser && !selectedJob && (
        <div style={{
          position: 'absolute',
          top: '100px',
          right: '20px',
          width: '320px',
          background: 'rgba(10, 14, 39, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(52, 152, 219, 0.3)',
          borderRadius: '20px',
          padding: '25px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
          zIndex: 100,
          animation: 'slideIn 0.4s ease-out'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '20px'
          }}>
            <div>
              <h3 style={{
                margin: 0,
                color: 'white',
                fontSize: '20px',
                fontWeight: 700,
                fontFamily: '"Orbitron", sans-serif'
              }}>
                {selectedUser.name}
              </h3>
              <p style={{
                margin: '5px 0 0 0',
                color: '#3498db',
                fontSize: '13px',
                fontWeight: 600
              }}>
                {selectedUser.title}
              </p>
            </div>
            <button
              onClick={() => setSelectedUser(null)}
              style={{
                background: 'rgba(231, 76, 60, 0.2)',
                border: '1px solid rgba(231, 76, 60, 0.3)',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                color: '#e74c3c',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(231, 76, 60, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(231, 76, 60, 0.2)';
              }}
            >
              ×
            </button>
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '15px',
            fontSize: '13px',
            color: 'rgba(255, 255, 255, 0.7)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(52, 152, 219, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(52, 152, 219, 0.2)'
            }}>
              <span>Company</span>
              <strong style={{ color: 'white' }}>{selectedUser.company}</strong>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(46, 204, 113, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(46, 204, 113, 0.2)'
            }}>
              <span>Industry</span>
              <strong style={{ color: 'white' }}>{selectedUser.industry}</strong>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(155, 89, 182, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(155, 89, 182, 0.2)'
            }}>
              <span>Network Circle</span>
              <strong style={{ color: 'white' }}>{selectedUser.networkCircle}° Connection</strong>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(241, 196, 15, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(241, 196, 15, 0.2)'
            }}>
              <span>Connections</span>
              <strong style={{ color: 'white' }}>{selectedUser.connections}</strong>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(231, 76, 60, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(231, 76, 60, 0.2)'
            }}>
              <span>Engagement</span>
              <strong style={{ color: 'white' }}>{Math.round(selectedUser.engagement)}%</strong>
            </div>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(52, 152, 219, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(52, 152, 219, 0.2)'
            }}>
              <span>Radiance Score</span>
              <strong style={{ color: 'white' }}>{(selectedUser.radianceScore * 100).toFixed(0)}%</strong>
            </div>

            <div style={{
              marginTop: '10px',
              padding: '15px',
              background: 'rgba(243, 156, 18, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(243, 156, 18, 0.2)'
            }}>
              <div style={{ 
                fontSize: '11px', 
                color: 'rgba(255, 255, 255, 0.5)',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Influence Metrics
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>👥 Followers</span>
                  <strong style={{ color: 'white' }}>{selectedUser.followers?.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>👁️ Impressions</span>
                  <strong style={{ color: 'white' }}>{selectedUser.impressions?.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>📊 Reach</span>
                  <strong style={{ color: 'white' }}>{selectedUser.reach?.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job detail panel */}
      {selectedJob && (
        <div style={{
          position: 'absolute',
          top: '100px',
          right: '20px',
          width: '360px',
          background: 'rgba(10, 14, 39, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(243, 156, 18, 0.4)',
          borderRadius: '20px',
          padding: '25px',
          boxShadow: '0 20px 60px rgba(243, 156, 18, 0.3)',
          zIndex: 100,
          animation: 'slideIn 0.4s ease-out'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '20px'
          }}>
            <div style={{ flex: 1 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px'
              }}>
                <span style={{ 
                  fontSize: '32px',
                  opacity: selectedJob.brightness,
                  filter: `brightness(${selectedJob.brightness * 150}%)`,
                  textShadow: `0 0 20px hsl(${120 * selectedJob.brightness}, 80%, 60%)`
                }}>
                  ☄️
                </span>
                <div>
                  <h3 style={{
                    margin: 0,
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: 700,
                    fontFamily: '"Orbitron", sans-serif'
                  }}>
                    {selectedJob.title}
                  </h3>
                  <p style={{
                    margin: '5px 0 0 0',
                    color: '#f39c12',
                    fontSize: '14px',
                    fontWeight: 600
                  }}>
                    {selectedJob.company}
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedJob(null)}
              style={{
                background: 'rgba(231, 76, 60, 0.2)',
                border: '1px solid rgba(231, 76, 60, 0.3)',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                color: '#e74c3c',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(231, 76, 60, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(231, 76, 60, 0.2)';
              }}
            >
              ×
            </button>
          </div>

          <div style={{
            padding: '15px',
            background: `linear-gradient(135deg, 
              hsla(${120 * selectedJob.brightness}, 70%, 30%, 0.2) 0%,
              hsla(${120 * selectedJob.brightness}, 70%, 20%, 0.1) 100%)`,
            borderRadius: '10px',
            border: `1px solid hsla(${120 * selectedJob.brightness}, 70%, 50%, 0.3)`,
            marginBottom: '20px'
          }}>
            <div style={{
              fontSize: '12px',
              color: 'rgba(255, 255, 255, 0.6)',
              marginBottom: '8px'
            }}>
              Job Brightness (Freshness)
            </div>
            <div style={{
              height: '8px',
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${selectedJob.brightness * 100}%`,
                height: '100%',
                background: `linear-gradient(90deg, 
                  hsl(${120 * selectedJob.brightness}, 80%, 50%) 0%,
                  hsl(${120 * selectedJob.brightness}, 80%, 70%) 100%)`,
                boxShadow: `0 0 10px hsl(${120 * selectedJob.brightness}, 80%, 60%)`,
                transition: 'width 0.5s ease'
              }} />
            </div>
            <div style={{
              fontSize: '11px',
              color: 'rgba(255, 255, 255, 0.5)',
              marginTop: '6px',
              textAlign: 'right'
            }}>
              {selectedJob.brightness > 0.7 ? '🔥 Hot!' : 
               selectedJob.brightness > 0.4 ? '⚡ Active' : '💤 Aging'}
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px',
            fontSize: '13px',
            color: 'rgba(255, 255, 255, 0.7)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(52, 152, 219, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(52, 152, 219, 0.2)'
            }}>
              <span>📍 Location</span>
              <strong style={{ color: 'white' }}>{selectedJob.location}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(46, 204, 113, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(46, 204, 113, 0.2)'
            }}>
              <span>💰 Salary</span>
              <strong style={{ color: 'white' }}>{selectedJob.salary}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(155, 89, 182, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(155, 89, 182, 0.2)'
            }}>
              <span>⏱️ Posted</span>
              <strong style={{ color: 'white' }}>{selectedJob.daysOld} days ago</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(241, 196, 15, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(241, 196, 15, 0.2)'
            }}>
              <span>👥 Applicants</span>
              <strong style={{ color: 'white' }}>{selectedJob.applicantCount}</strong>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '12px',
              background: 'rgba(52, 152, 219, 0.1)',
              borderRadius: '10px',
              border: '1px solid rgba(52, 152, 219, 0.2)'
            }}>
              <span>📋 Type</span>
              <strong style={{ color: 'white' }}>{selectedJob.type}</strong>
            </div>
          </div>

          <button
            onClick={() => {
              setChasingJob(chasingJob ? null : selectedJob);
            }}
            style={{
              width: '100%',
              marginTop: '20px',
              padding: '15px',
              background: chasingJob 
                ? 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
                : 'linear-gradient(135deg, #f39c12 0%, #e74c3c 100%)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              fontSize: '14px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              fontFamily: '"Orbitron", sans-serif',
              transition: 'all 0.3s ease',
              boxShadow: '0 5px 20px rgba(243, 156, 18, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 30px rgba(243, 156, 18, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 5px 20px rgba(243, 156, 18, 0.3)';
            }}
          >
            {chasingJob ? '⏸️ Stop Chase' : '🚀 Chase Meteorite'}
          </button>

          <button
            onClick={() => setShowJobPath(!showJobPath)}
            style={{
              width: '100%',
              marginTop: '10px',
              padding: '12px',
              background: showJobPath
                ? 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)'
                : 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)',
              border: 'none',
              borderRadius: '10px',
              color: 'white',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              fontFamily: '"Orbitron", sans-serif',
              transition: 'all 0.3s ease',
              boxShadow: '0 3px 15px rgba(52, 152, 219, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 5px 20px rgba(52, 152, 219, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 3px 15px rgba(52, 152, 219, 0.3)';
            }}
          >
            {showJobPath ? '🗺️ Hide Path' : '🧭 Show Path to Job'}
          </button>

          <p style={{
            marginTop: '15px',
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.4)',
            textAlign: 'center',
            lineHeight: 1.5
          }}>
            The meteorite is traveling through space away from applicants.
            Newer jobs shine brighter and move faster!
          </p>
        </div>
      )}

      {/* Job Requirements Path Panel */}
      {selectedJob && showJobPath && (() => {
        const requirements = getMissingRequirements(selectedJob);
        return (
          <div style={{
            position: 'absolute',
            top: '100px',
            left: '20px',
            width: '380px',
            maxHeight: '70vh',
            overflowY: 'auto',
            background: 'rgba(10, 14, 39, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(46, 204, 113, 0.4)',
            borderRadius: '20px',
            padding: '25px',
            boxShadow: '0 20px 60px rgba(46, 204, 113, 0.3)',
            zIndex: 99,
            animation: 'slideIn 0.4s ease-out'
          }}>
            <h3 style={{
              margin: '0 0 20px 0',
              color: 'white',
              fontSize: '20px',
              fontWeight: 700,
              fontFamily: '"Orbitron", sans-serif',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '24px' }}>🗺️</span>
              Journey Requirements
            </h3>

            {/* Path Overview */}
            <div style={{
              padding: '15px',
              background: 'linear-gradient(135deg, rgba(46, 204, 113, 0.2) 0%, rgba(52, 152, 219, 0.2) 100%)',
              borderRadius: '10px',
              border: '1px solid rgba(46, 204, 113, 0.3)',
              marginBottom: '20px'
            }}>
              <div style={{
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.7)',
                marginBottom: '8px'
              }}>
                Path to {selectedJob.company}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'white',
                fontWeight: 700
              }}>
                {selectedJob.title}
              </div>
              <div style={{
                marginTop: '10px',
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.6)'
              }}>
                🌌 Galaxy: {selectedJob.company} → ⚫ CEO → ☀️ {selectedJob.team} → 👤 {selectedJob.hiringManager}
              </div>
            </div>

            {/* Skills Required (Moons) */}
            <div style={{
              marginBottom: '20px',
              padding: '15px',
              background: 'rgba(155, 89, 182, 0.15)',
              borderRadius: '10px',
              border: '1px solid rgba(155, 89, 182, 0.3)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px'
              }}>
                <span style={{ fontSize: '20px' }}>🌙</span>
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'white',
                    fontFamily: '"Orbitron", sans-serif'
                  }}>
                    Skills (Moons)
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }}>
                    Orbit around your capabilities
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '10px'
              }}>
                {selectedJob.requiredSkills.map((skill, idx) => {
                  const hasSkill = userSkills.includes(skill);
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '6px 12px',
                        background: hasSkill 
                          ? 'rgba(46, 204, 113, 0.2)'
                          : 'rgba(231, 76, 60, 0.2)',
                        border: `1px solid ${hasSkill ? 'rgba(46, 204, 113, 0.4)' : 'rgba(231, 76, 60, 0.4)'}`,
                        borderRadius: '15px',
                        fontSize: '11px',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <span>{hasSkill ? '✅' : '❌'}</span>
                      {skill}
                    </div>
                  );
                })}
              </div>

              {requirements.missingSkills.length > 0 && (
                <div style={{
                  padding: '10px',
                  background: 'rgba(231, 76, 60, 0.1)',
                  borderRadius: '8px',
                  fontSize: '11px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  marginTop: '10px'
                }}>
                  <strong style={{ color: '#e74c3c' }}>⚠️ Missing:</strong> {requirements.missingSkills.join(', ')}
                </div>
              )}
            </div>

            {/* Network Strength (Gravity) */}
            <div style={{
              marginBottom: '20px',
              padding: '15px',
              background: 'rgba(52, 152, 219, 0.15)',
              borderRadius: '10px',
              border: '1px solid rgba(52, 152, 219, 0.3)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px'
              }}>
                <span style={{ fontSize: '20px' }}>🌊</span>
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'white',
                    fontFamily: '"Orbitron", sans-serif'
                  }}>
                    Network Strength (Gravity)
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }}>
                    Pull towards opportunities
                  </div>
                </div>
              </div>

              <div style={{
                marginBottom: '10px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  marginBottom: '5px'
                }}>
                  <span>Your Connections</span>
                  <strong style={{ color: 'white' }}>{networkData.mainUser.connections}</strong>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  marginBottom: '5px'
                }}>
                  <span>Required (Min)</span>
                  <strong style={{ color: 'white' }}>{selectedJob.requiredConnectionsMin}</strong>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: 'rgba(255, 255, 255, 0.7)',
                  marginBottom: '10px'
                }}>
                  <span>Ideal</span>
                  <strong style={{ color: 'white' }}>{selectedJob.requiredConnectionsIdeal}</strong>
                </div>
              </div>

              <div style={{
                height: '10px',
                background: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '5px',
                overflow: 'hidden',
                marginBottom: '8px'
              }}>
                <div style={{
                  width: `${Math.min(100, requirements.networkStrength)}%`,
                  height: '100%',
                  background: requirements.meetsMinConnections
                    ? 'linear-gradient(90deg, #2ecc71 0%, #27ae60 100%)'
                    : 'linear-gradient(90deg, #f39c12 0%, #e74c3c 100%)',
                  transition: 'width 0.5s ease'
                }} />
              </div>

              <div style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.6)',
                textAlign: 'center'
              }}>
                Network Strength: {requirements.networkStrength}%
                {!requirements.meetsMinConnections && (
                  <span style={{ color: '#e74c3c', display: 'block', marginTop: '5px' }}>
                    Need {requirements.connectionGap} more connections
                  </span>
                )}
              </div>
            </div>

            {/* Company Hierarchy */}
            <div style={{
              marginBottom: '20px',
              padding: '15px',
              background: 'rgba(241, 196, 15, 0.15)',
              borderRadius: '10px',
              border: '1px solid rgba(241, 196, 15, 0.3)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '12px'
              }}>
                <span style={{ fontSize: '20px' }}>🌌</span>
                <div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'white',
                    fontFamily: '"Orbitron", sans-serif'
                  }}>
                    Company Galaxy Structure
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }}>
                    Navigate the corporate cosmos
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{
                  padding: '12px',
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '4px' }}>
                    ⚫ CEO (Black Hole)
                  </div>
                  <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>
                    {selectedJob.ceo}
                  </div>
                </div>

                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 165, 0, 0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 165, 0, 0.2)'
                }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '4px' }}>
                    ☀️ Team (Solar System)
                  </div>
                  <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>
                    {selectedJob.team}
                  </div>
                </div>

                <div style={{
                  padding: '12px',
                  background: 'rgba(255, 140, 0, 0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 140, 0, 0.2)'
                }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '4px' }}>
                    🌟 Hiring Manager (Sun)
                  </div>
                  <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>
                    {selectedJob.hiringManager}
                  </div>
                </div>

                <div style={{
                  padding: '12px',
                  background: 'rgba(136, 204, 255, 0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(136, 204, 255, 0.2)'
                }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '4px' }}>
                    🌙 Recruiters (Moons)
                  </div>
                  <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>
                    {selectedJob.recruiters.join(', ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Experience */}
            <div style={{
              padding: '15px',
              background: 'rgba(230, 126, 34, 0.15)',
              borderRadius: '10px',
              border: '1px solid rgba(230, 126, 34, 0.3)',
              marginBottom: '15px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{
                  fontSize: '13px',
                  color: 'rgba(255, 255, 255, 0.7)'
                }}>
                  ⏳ Experience Required
                </div>
                <div style={{
                  fontSize: '16px',
                  color: 'white',
                  fontWeight: 700
                }}>
                  {selectedJob.experienceYears}+ years
                </div>
              </div>
            </div>

            {/* Journey Status */}
            <div style={{
              padding: '15px',
              background: requirements.hasAllSkills && requirements.meetsMinConnections
                ? 'linear-gradient(135deg, rgba(46, 204, 113, 0.2) 0%, rgba(39, 174, 96, 0.2) 100%)'
                : 'linear-gradient(135deg, rgba(243, 156, 18, 0.2) 0%, rgba(230, 126, 34, 0.2) 100%)',
              borderRadius: '10px',
              border: requirements.hasAllSkills && requirements.meetsMinConnections
                ? '1px solid rgba(46, 204, 113, 0.4)'
                : '1px solid rgba(243, 156, 18, 0.4)',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '32px',
                marginBottom: '10px'
              }}>
                {requirements.hasAllSkills && requirements.meetsMinConnections ? '✅' : '⚠️'}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'white',
                fontWeight: 700,
                marginBottom: '5px'
              }}>
                {requirements.hasAllSkills && requirements.meetsMinConnections 
                  ? 'Ready for Journey!' 
                  : 'Prepare for Journey'}
              </div>
              <div style={{
                fontSize: '11px',
                color: 'rgba(255, 255, 255, 0.6)'
              }}>
                {requirements.hasAllSkills && requirements.meetsMinConnections
                  ? 'You meet all minimum requirements'
                  : 'Gain skills and connections to reach this opportunity'}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Legend */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        background: 'rgba(10, 14, 39, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(52, 152, 219, 0.3)',
        borderRadius: '15px',
        padding: '20px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
        zIndex: 100
      }}>
        <h4 style={{
          margin: '0 0 15px 0',
          color: 'white',
          fontSize: '14px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontFamily: '"Orbitron", sans-serif'
        }}>
          Heatmap: {heatmapMode}
        </h4>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center',
          gap: '10px',
          fontSize: '12px',
          color: 'rgba(255, 255, 255, 0.7)'
        }}>
          <div style={{
            width: '150px',
            height: '20px',
            borderRadius: '10px',
            background: 'linear-gradient(90deg, hsl(240, 85%, 60%) 0%, hsl(120, 85%, 60%) 50%, hsl(0, 85%, 60%) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span>Low → High</span>
            <span style={{ fontSize: '10px', opacity: 0.6 }}>
              {heatmapMode === 'connections' ? 'Network size' :
               heatmapMode === 'jobs' ? 'Career level' :
               'Engagement rate'}
            </span>
          </div>
        </div>
      </div>

      {/* Jobs button and list */}
      <div style={{
        position: 'absolute',
        bottom: '120px',
        left: '20px',
        zIndex: 100
      }}>
        <button
          onClick={() => setShowJobList(!showJobList)}
          style={{
            padding: '15px 25px',
            background: showJobList 
              ? 'linear-gradient(135deg, #f39c12 0%, #e74c3c 100%)'
              : 'linear-gradient(135deg, #3498db 0%, #2ecc71 100%)',
            border: 'none',
            borderRadius: '15px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontFamily: '"Orbitron", sans-serif',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.5)';
          }}
        >
          <span style={{ fontSize: '18px' }}>☄️</span>
          {showJobList ? 'Hide Jobs' : 'View Jobs'}
        </button>

        {showJobList && (
          <div style={{
            marginTop: '15px',
            width: '400px',
            maxHeight: '500px',
            overflowY: 'auto',
            background: 'rgba(10, 14, 39, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(52, 152, 219, 0.3)',
            borderRadius: '15px',
            padding: '20px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
            animation: 'slideIn 0.4s ease-out'
          }}>
            <h3 style={{
              margin: '0 0 20px 0',
              color: 'white',
              fontSize: '18px',
              fontWeight: 700,
              fontFamily: '"Orbitron", sans-serif',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '24px' }}>☄️</span>
              Available Jobs
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {jobData.map((job) => (
                <div
                  key={job.id}
                  onClick={() => {
                    setSelectedJob(job);
                    setShowJobList(false);
                  }}
                  style={{
                    padding: '15px',
                    background: selectedJob?.id === job.id
                      ? 'rgba(243, 156, 18, 0.2)'
                      : 'rgba(52, 152, 219, 0.1)',
                    border: `1px solid ${selectedJob?.id === job.id 
                      ? 'rgba(243, 156, 18, 0.4)' 
                      : 'rgba(52, 152, 219, 0.2)'}`,
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(52, 152, 219, 0.2)';
                    e.currentTarget.style.transform = 'translateX(5px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = selectedJob?.id === job.id
                      ? 'rgba(243, 156, 18, 0.2)'
                      : 'rgba(52, 152, 219, 0.1)';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  {/* Brightness indicator */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: '4px',
                    height: '100%',
                    background: `linear-gradient(180deg, 
                      hsl(${120 * job.brightness}, 80%, 60%) 0%, 
                      hsl(${120 * job.brightness}, 80%, 40%) 100%)`,
                    boxShadow: `0 0 10px hsl(${120 * job.brightness}, 80%, 60%)`
                  }} />

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '8px'
                  }}>
                    <h4 style={{
                      margin: 0,
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: 700,
                      flex: 1
                    }}>
                      {job.title}
                    </h4>
                    <span style={{
                      fontSize: '18px',
                      opacity: job.brightness,
                      filter: `brightness(${job.brightness * 150}%)`
                    }}>
                      ✨
                    </span>
                  </div>

                  <div style={{
                    color: '#3498db',
                    fontSize: '12px',
                    fontWeight: 600,
                    marginBottom: '6px'
                  }}>
                    {job.company}
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }}>
                    <span>📍 {job.location}</span>
                    <span>⏱️ {job.daysOld}d old</span>
                  </div>

                  <div style={{
                    marginTop: '8px',
                    fontSize: '11px',
                    color: 'rgba(255, 255, 255, 0.6)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>👥 {job.applicantCount} applicants</span>
                    <span style={{
                      padding: '3px 8px',
                      background: 'rgba(46, 204, 113, 0.2)',
                      borderRadius: '5px',
                      color: '#2ecc71'
                    }}>
                      {job.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        background: 'rgba(10, 14, 39, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(52, 152, 219, 0.3)',
        borderRadius: '15px',
        padding: '20px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
        fontSize: '12px',
        color: 'rgba(255, 255, 255, 0.7)',
        maxWidth: '280px',
        zIndex: 100
      }}>
        <h4 style={{
          margin: '0 0 10px 0',
          color: 'white',
          fontSize: '14px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontFamily: '"Orbitron", sans-serif'
        }}>
          Controls
        </h4>
        <div style={{ lineHeight: 1.8 }}>
          <div>🖱️ <strong>Move</strong>: Drag mouse</div>
          <div>🔍 <strong>Zoom</strong>: Scroll wheel</div>
          <div>👆 <strong>Select</strong>: Click planet/meteorite</div>
          <div>🎮 <strong>Views</strong>: Toggle modes</div>
          <div>🌡️ <strong>Heatmap</strong>: Visualize data</div>
          <div>☄️ <strong>Jobs</strong>: View opportunities</div>
          <div>🚀 <strong>Chase</strong>: Follow job meteorite</div>
          <div>🗺️ <strong>Path</strong>: See requirements</div>
        </div>
        <div style={{
          marginTop: '12px',
          padding: '10px',
          background: 'rgba(243, 156, 18, 0.1)',
          borderRadius: '8px',
          border: '1px solid rgba(243, 156, 18, 0.2)',
          fontSize: '10px',
          lineHeight: 1.6
        }}>
          <strong style={{ color: '#f39c12' }}>Universe Map:</strong>
          <div style={{ marginTop: '5px' }}>
            • 🌟 You = Center Sun<br/>
            • 🪐 Connections = Planets<br/>
            • ☄️ Jobs = Meteorites<br/>
            • 🌌 Companies = Galaxies<br/>
            • ⚫ CEO = Black Hole<br/>
            • ☀️ Managers = Suns<br/>
            • 🌙 Skills = Moons
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkedInUniverse;