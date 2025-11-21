;(function(){
    const PAGES = { index:'index.html', login:'login.html', receiverLogin:'receiver-login.html', register:'register.html', send:'send-sms.html', encrypt:'encryption.html', decrypt:'decrypt.html' };
	const API_BASE = '/api';
    const deliveredMarked = new Set();
    let nextAllowedRenderTs = 0;

	// Use sessionStorage instead of localStorage to isolate sessions per tab
	// This prevents tabs from interfering with each other's authentication
	function getUser(){ 
		try { 
			const user = sessionStorage.getItem('sms_user');
			if (!user || user === 'null') return null;
			return JSON.parse(user);
		} catch { 
			return null; 
		} 
	}
	function setUser(u){ 
		if (u) {
			sessionStorage.setItem('sms_user', JSON.stringify(u));
		} else {
			sessionStorage.removeItem('sms_user');
		}
	}
	function clearUser(){ 
		sessionStorage.removeItem('sms_user'); 
		sessionStorage.removeItem('sms_token'); 
	}
	function getToken(){ 
		return sessionStorage.getItem('sms_token'); 
	}
	function setToken(t){ 
		if (t) {
			sessionStorage.setItem('sms_token', t);
		} else {
			sessionStorage.removeItem('sms_token');
		}
	}
	function currentPage(){ return (location.pathname.split('/').pop() || 'index.html'); }

	function smoothNavigate(href){
		if (!href) return;
		try { history.scrollRestoration = 'manual'; } catch {}
		requestAnimationFrame(()=>{ location.assign(href); });
	}

	function setActiveNav(){
		const curr = currentPage();
		document.querySelectorAll('[data-nav]')?.forEach(a=>{
			const href = a.getAttribute('href')||'';
			if (href.endsWith(curr)) a.classList.add('active'); else a.classList.remove('active');
		});
	}

	function updateAuthUI(){
		const user = getUser();
		const navLinks = document.querySelector('.nav-links');
		if (!navLinks) return;
		
		// Get all navigation elements
		const loginBtn = document.querySelector('[data-login]');
		const registerBtn = document.querySelector('[data-register]');
		const logoutBtn = document.querySelector('[data-logout]');
		const greeting = document.querySelector('[data-greeting]');
		
		// Find existing navigation links
		const homeLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('index.html') && a.textContent.trim() === 'Home') 
			|| Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('index.html'));
		const aboutLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('about.html'));
		const dashLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('index.html') && (a.textContent.includes('Dashboard') || a.textContent.includes('Home')));
		const sendLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('send-sms.html'));
		const encLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('encryption.html'));
		const receivedSmsLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').includes('decrypt.html') && a.textContent.includes('Received'));
		const decryptLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').includes('decrypt.html') && !a.textContent.includes('Received') && !a.textContent.includes('Decrypted'));
		const decryptedLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').includes('decrypt.html') && a.textContent.includes('Decrypted')) || Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').endsWith('decrypted.html'));
		
		// Determine user role
		const userRole = user?.role || (user?.email && user.email.includes('@receiver.local') ? 'RECEIVER' : 'SENDER');
		const isReceiver = userRole === 'RECEIVER';
		const isSender = userRole === 'SENDER';
		const isAdmin = userRole === 'ADMIN';
		
		// Hide all navigation items first
		if (loginBtn) loginBtn.style.display = 'none';
		if (registerBtn) registerBtn.style.display = 'none';
		if (logoutBtn) logoutBtn.style.display = 'none';
		if (dashLink) dashLink.style.display = 'none';
		if (sendLink) sendLink.style.display = 'none';
		if (encLink) encLink.style.display = 'none';
		if (decryptLink) decryptLink.style.display = 'none';
		if (decryptedLink) decryptedLink.style.display = 'none';
		if (receivedSmsLink) receivedSmsLink.style.display = 'none';
		
		// Hide any other navigation links that shouldn't be visible
		const allNavLinks = Array.from(navLinks.querySelectorAll('a[data-nav]'));
		allNavLinks.forEach(link => {
			const href = link.getAttribute('href') || '';
			// Hide links that are not role-specific
			if (href.includes('receiver-login') || href.includes('send-sms') || href.includes('encryption')) {
				link.style.display = 'none';
			}
		});
		
		if (user) {
			// User is logged in - show role-specific navigation
			// Ensure logout button exists and is at the end
			let logoutElement = logoutBtn;
			if (!logoutElement) {
				logoutElement = document.createElement('button');
				logoutElement.setAttribute('data-logout', '');
				logoutElement.className = 'btn ghost';
				logoutElement.textContent = 'Logout';
				navLinks.appendChild(logoutElement);
				logoutElement.addEventListener('click', handleLogout);
			}
			logoutElement.style.display = 'inline-flex';
			
			if (isSender) {
				// SENDER navigation: Dashboard, Send SMS, Encryption, Logout
				if (dashLink) {
					dashLink.textContent = 'Dashboard';
					dashLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (dashLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(dashLink, logoutElement);
					}
				} else {
					// Create Dashboard link if it doesn't exist
					const dash = document.createElement('a');
					dash.setAttribute('data-nav', '');
					dash.setAttribute('href', 'index.html');
					dash.textContent = 'Dashboard';
					navLinks.insertBefore(dash, logoutElement);
				}
				
				if (sendLink) {
					sendLink.textContent = 'Send SMS';
					sendLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (sendLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(sendLink, logoutElement);
					}
				} else {
					const send = document.createElement('a');
					send.setAttribute('data-nav', '');
					send.setAttribute('href', 'send-sms.html');
					send.textContent = 'Send SMS';
					navLinks.insertBefore(send, logoutElement);
				}
				
				if (encLink) {
					encLink.textContent = 'Encryption';
					encLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (encLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(encLink, logoutElement);
					}
				} else {
					const enc = document.createElement('a');
					enc.setAttribute('data-nav', '');
					enc.setAttribute('href', 'encryption.html');
					enc.textContent = 'Encryption';
					navLinks.insertBefore(enc, logoutElement);
				}
			} else if (isReceiver) {
				// RECEIVER navigation: Dashboard, Received SMS, Decrypted, Logout
				// Hide all sender/admin specific links
				if (sendLink) sendLink.style.display = 'none';
				if (encLink) encLink.style.display = 'none';
				
				// Ensure logout button exists and is at the end
				let logoutElement = logoutBtn;
				if (!logoutElement) {
					logoutElement = document.createElement('button');
					logoutElement.setAttribute('data-logout', '');
					logoutElement.className = 'btn ghost';
					logoutElement.textContent = 'Logout';
					navLinks.appendChild(logoutElement);
					logoutElement.addEventListener('click', handleLogout);
				}
				logoutElement.style.display = 'inline-flex';
				
				// Dashboard link
				if (dashLink) {
					dashLink.textContent = 'Dashboard';
					dashLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (dashLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(dashLink, logoutElement);
					}
				} else {
					const dash = document.createElement('a');
					dash.setAttribute('data-nav', '');
					dash.setAttribute('href', 'index.html');
					dash.textContent = 'Dashboard';
					navLinks.insertBefore(dash, logoutElement);
				}
				
				// Received SMS link (points to decrypt.html with view=received parameter)
				if (decryptLink) {
					decryptLink.textContent = 'Received SMS';
					decryptLink.setAttribute('href', 'decrypt.html?view=received');
					decryptLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (decryptLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(decryptLink, logoutElement);
					}
				} else {
					const received = document.createElement('a');
					received.setAttribute('data-nav', '');
					received.setAttribute('href', 'decrypt.html?view=received');
					received.textContent = 'Received SMS';
					navLinks.insertBefore(received, logoutElement);
				}
				
				// Decrypted link (points to decrypt.html with view=decrypt parameter)
				if (decryptedLink) {
					decryptedLink.textContent = 'Decrypted';
					decryptedLink.setAttribute('href', 'decrypt.html?view=decrypt');
					decryptedLink.style.display = 'inline-flex';
					// Move before logout if needed
					if (decryptedLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(decryptedLink, logoutElement);
					}
				} else {
					const decrypted = document.createElement('a');
					decrypted.setAttribute('data-nav', '');
					decrypted.setAttribute('href', 'decrypt.html?view=decrypt');
					decrypted.textContent = 'Decrypted';
					navLinks.insertBefore(decrypted, logoutElement);
				}
			} else if (isAdmin) {
				// ADMIN navigation: Dashboard, User Management, System Logs, Security, Logout
				// Ensure logout button exists and is at the end
				let logoutElement = logoutBtn;
				if (!logoutElement) {
					logoutElement = document.createElement('button');
					logoutElement.setAttribute('data-logout', '');
					logoutElement.className = 'btn ghost';
					logoutElement.textContent = 'Logout';
					navLinks.appendChild(logoutElement);
					logoutElement.addEventListener('click', handleLogout);
				}
				logoutElement.style.display = 'inline-flex';
				
				// Dashboard link
				if (dashLink) {
					dashLink.textContent = 'Dashboard';
					dashLink.style.display = 'inline-flex';
					if (dashLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(dashLink, logoutElement);
					}
				} else {
					const dash = document.createElement('a');
					dash.setAttribute('data-nav', '');
					dash.setAttribute('href', 'admin-dashboard.html');
					dash.textContent = 'Dashboard';
					navLinks.insertBefore(dash, logoutElement);
				}
				
				// User Management link
				const userMgmtLink = Array.from(document.querySelectorAll('[data-nav]')).find(a=> (a.getAttribute('href')||'').includes('admin-dashboard.html') && a.textContent.includes('User'));
				if (!userMgmtLink) {
					const userMgmt = document.createElement('a');
					userMgmt.setAttribute('data-nav', '');
					userMgmt.setAttribute('href', 'admin-dashboard.html?view=users');
					userMgmt.textContent = 'User Management';
					navLinks.insertBefore(userMgmt, logoutElement);
				} else {
					userMgmtLink.setAttribute('href', 'admin-dashboard.html?view=users');
					userMgmtLink.style.display = 'inline-flex';
					if (userMgmtLink.nextSibling !== logoutElement) {
						navLinks.insertBefore(userMgmtLink, logoutElement);
					}
				}
			}
			
			if (greeting) {
				if (isReceiver) {
					greeting.textContent = 'Hi, Receiver';
				} else if (isAdmin) {
					greeting.textContent = `Hi, Admin`;
				} else {
					greeting.textContent = `Hi, ${user.firstName || user.email || 'User'}`;
				}
			}
		} else {
			// User is not logged in - show Home, Login, Register (and About Us on other pages)
			// Check for existing links by href to avoid duplicates
			const allNavLinks = Array.from(navLinks.querySelectorAll('a'));
			const existingHome = homeLink || allNavLinks.find(a => a.getAttribute('href') === 'index.html');
			const existingLogin = loginBtn || allNavLinks.find(a => a.getAttribute('href') === 'login.html');
			const existingRegister = registerBtn || allNavLinks.find(a => a.getAttribute('href') === 'register.html');
			const existingAbout = aboutLink || allNavLinks.find(a => a.getAttribute('href') === 'about.html');
			
			// Home link
			if (existingHome) {
				existingHome.textContent = 'Home';
				existingHome.style.display = 'inline-flex';
				if (!existingHome.hasAttribute('data-nav')) existingHome.setAttribute('data-nav', '');
			} else {
				const home = document.createElement('a');
				home.setAttribute('data-nav', '');
				home.setAttribute('href', 'index.html');
				home.textContent = 'Home';
				navLinks.appendChild(home);
			}
			
			// Login link
			if (existingLogin) {
				existingLogin.textContent = 'Login';
				existingLogin.style.display = 'inline-flex';
				if (!existingLogin.hasAttribute('data-nav')) existingLogin.setAttribute('data-nav', '');
				if (!existingLogin.hasAttribute('data-login')) existingLogin.setAttribute('data-login', '');
			} else {
				const login = document.createElement('a');
				login.setAttribute('data-nav', '');
				login.setAttribute('data-login', '');
				login.setAttribute('href', 'login.html');
				login.textContent = 'Login';
				navLinks.appendChild(login);
			}
			
			// Register link
			if (existingRegister) {
				existingRegister.textContent = 'Register';
				existingRegister.style.display = 'inline-flex';
				if (!existingRegister.hasAttribute('data-nav')) existingRegister.setAttribute('data-nav', '');
				if (!existingRegister.hasAttribute('data-register')) existingRegister.setAttribute('data-register', '');
			} else {
				const register = document.createElement('a');
				register.setAttribute('data-nav', '');
				register.setAttribute('data-register', '');
				register.setAttribute('href', 'register.html');
				register.textContent = 'Register';
				navLinks.appendChild(register);
			}
			
			// About Us link - only show on pages that need it (not on about.html itself)
			const currentPage = window.location.pathname.split('/').pop() || 'index.html';
			if (currentPage !== 'about.html') {
				if (existingAbout) {
					existingAbout.style.display = 'inline-flex';
					if (!existingAbout.hasAttribute('data-nav')) existingAbout.setAttribute('data-nav', '');
				} else {
					const about = document.createElement('a');
					about.setAttribute('data-nav', '');
					about.setAttribute('href', 'about.html');
					about.textContent = 'About Us';
					navLinks.appendChild(about);
				}
			} else {
				// Hide About Us link on about.html page
				if (existingAbout) existingAbout.style.display = 'none';
			}
			
			if (greeting) greeting.textContent = '';
		}
	}

	function handleLogout(){ clearUser(); location.href = PAGES.index; }

	async function apiCall(endpoint, options = {}) {
		const token = getToken();
		const headers = {
			'Content-Type': 'application/json',
			...options.headers
		};
		if (token) headers['Authorization'] = `Bearer ${token}`;
		
		const response = await fetch(API_BASE + endpoint, {
			...options,
			headers
		});
		
		if (response.status === 401) {
			clearUser();
			location.href = PAGES.login;
			return null;
		}
		
		return response;
	}

	async function onSubmitRegister(e){
		console.log('Registration form submitted');
		e.preventDefault();
		e.stopPropagation();
		
		const f = e.target;
		if (!f) {
			console.error('Form element not found');
			alert('Form submission error. Please refresh the page and try again.');
			return;
		}
		
		console.log('Form found, extracting values...');
		// Get form values using multiple methods for compatibility
		const firstName = (f.querySelector('#firstName') || f.elements?.firstName || f['firstName'])?.value?.trim();
		const lastName = (f.querySelector('#lastName') || f.elements?.lastName || f['lastName'])?.value?.trim();
		const email = (f.querySelector('#email') || f.elements?.email || f['email'])?.value?.trim();
		const phone = (f.querySelector('#phone') || f.elements?.phone || f['phone'])?.value?.trim();
		const password = (f.querySelector('#password') || f.elements?.password || f['password'])?.value;
		const confirmPassword = (f.querySelector('#confirmPassword') || f.elements?.confirmPassword || f['confirmPassword'])?.value;
		const accountTypeRadio = f.querySelector('input[name="accountType"]:checked');
		const accountType = accountTypeRadio ? accountTypeRadio.value : null;
		
		console.log('Extracted values:', { firstName: !!firstName, lastName: !!lastName, email, phone, password: !!password, accountType });
		
		const data = {
			firstName: firstName,
			lastName: lastName,
			email: email,
			phone: phone,
			password: password,
			accountType: accountType || 'SENDER' // Default to SENDER if not selected
		};
		
		// Validate required fields
		if (!data.firstName || !data.lastName || !data.email || !data.phone || !data.password) {
			const errorDiv = f.querySelector('[data-error]');
			if (errorDiv) {
				errorDiv.textContent = 'Please fill in all required fields.';
				errorDiv.style.display = 'block';
			} else {
				alert('Please fill in all required fields.');
			}
			console.error('Missing fields:', { firstName: !!data.firstName, lastName: !!data.lastName, email: !!data.email, phone: !!data.phone, password: !!data.password });
			return;
		}
		
		// Validate account type
		if (!accountType || (accountType !== 'SENDER' && accountType !== 'RECEIVER')) {
			const errorDiv = f.querySelector('[data-error]');
			if (errorDiv) {
				errorDiv.textContent = 'Please select an account type (Sender or Receiver).';
				errorDiv.style.display = 'block';
			} else {
				alert('Please select an account type (Sender or Receiver).');
			}
			return;
		}
		
		// Validate password confirmation
		if (confirmPassword && confirmPassword !== password) {
			const errorDiv = f.querySelector('[data-error]');
			if (errorDiv) {
				errorDiv.textContent = 'Passwords do not match.';
				errorDiv.style.display = 'block';
			} else {
				alert('Passwords do not match.');
			}
			return;
		}
		
		// Validate email format
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(data.email)) {
			const errorDiv = f.querySelector('[data-error]');
			if (errorDiv) {
				errorDiv.textContent = 'Please enter a valid email address.';
				errorDiv.style.display = 'block';
			} else {
				alert('Please enter a valid email address.');
			}
			return;
		}
		
		// Validate password length
		if (data.password.length < 6) {
			const errorDiv = f.querySelector('[data-error]');
			if (errorDiv) {
				errorDiv.textContent = 'Password must be at least 6 characters long.';
				errorDiv.style.display = 'block';
			} else {
				alert('Password must be at least 6 characters long.');
			}
			return;
		}
		
		// Clean phone number
		let cleanPhone = data.phone.replace(/[\s\-\(\)]/g, '');
		if (!cleanPhone.startsWith('+')) {
			cleanPhone = '+91' + cleanPhone;
		}
		data.phone = cleanPhone;
		
		console.log('Registering user with data:', { ...data, password: '***' });
		
		// Show loading state
		const submitBtn = f.querySelector('button[type="submit"]');
		const originalBtnText = submitBtn?.textContent;
		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = 'Registering...';
		}
		
		try {
			console.log('Sending registration request to:', API_BASE + '/auth/register');
			console.log('Registration data:', JSON.stringify({ ...data, password: '***' }));
			// Use fetch directly for registration (no auth required)
			const response = await fetch(API_BASE + '/auth/register', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json; charset=UTF-8',
					'Accept': 'application/json'
				},
				body: JSON.stringify(data)
			});
			
			console.log('Response status:', response?.status);
			
			if (response?.ok) {
				const result = await response.json();
				console.log('Registration successful:', result);
				
				// AuthResponse contains: token, id, firstName, lastName, email, phone, role
				const userData = {
					id: result.id,
					firstName: result.firstName,
					lastName: result.lastName,
					email: result.email,
					phone: result.phone,
					role: result.role || 'SENDER' // Default to SENDER if role not provided
				};
				
				setUser(userData);
				
				if (result.token) {
					setToken(result.token);
				} else {
					console.error('No token in response:', result);
					if (submitBtn) {
						submitBtn.disabled = false;
						submitBtn.textContent = originalBtnText;
					}
					alert('Registration succeeded but no authentication token received. Please login manually.');
					return;
				}
				
				// Update auth UI
				updateAuthUI();
				
				// Best effort: ensure a default key exists for immediate sending (only for SENDER)
				if (accountType === 'SENDER') {
					try { 
						const token = getToken();
						if (token) {
							await fetch(API_BASE + '/encryption/keys/generate', {
								method: 'POST',
								headers: {
									'Content-Type': 'application/json',
									'Authorization': `Bearer ${token}`
								},
								body: JSON.stringify({ keyName: 'Default Key' })
							}).catch(err => console.warn('Key generation failed (non-fatal):', err));
						}
					} catch (keyErr) {
						console.warn('Failed to generate default key:', keyErr);
						// Non-fatal error
					}
				}
				
				// Show success message
				if (submitBtn) {
					submitBtn.textContent = 'Success! Redirecting...';
				}
				
				// Redirect based on account type
				setTimeout(() => {
					// Redirect both receivers and senders to dashboard
					window.location.href = PAGES.index;
				}, 200);
			} else {
				const status = response.status;
				let errorText = 'Unknown error';
				try {
					errorText = await response.text();
					if (!errorText || errorText.trim() === '') {
						errorText = `HTTP ${status}: Registration failed`;
					}
				} catch (textErr) {
					errorText = `HTTP ${status}: Failed to register`;
				}
				console.error('Registration failed:', status, errorText);
				
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				
				const errorDiv = f.querySelector('[data-error]');
				console.error('Registration failed with error:', errorText);
				if (errorDiv) {
					errorDiv.textContent = errorText;
					errorDiv.style.display = 'block';
					console.log('Error displayed in form');
				} else {
					console.log('No error div found, using alert');
					alert('Registration failed: ' + errorText);
				}
			}
		} catch (err) {
			console.error('Registration error:', err);
			
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = originalBtnText;
			}
			
			alert('Registration failed: ' + (err.message || 'Network error. Please check your connection and try again.'));
		}
	}

	async function onSubmitLogin(e){
		if (e && e.preventDefault) {
			e.preventDefault();
		}
		if (e && e.stopPropagation) {
			e.stopPropagation();
		}
		
		const f = e && e.target ? e.target : document.querySelector('[data-form="login"]');
		if (!f) {
			console.error('Form element not found');
			alert('Form submission error. Please refresh the page and try again.');
			return;
		}
		
		// Get selected role - check multiple sources
		const roleFromBody = document.body.getAttribute('data-login-role');
		const roleRadio = f.querySelector('input[name="loginRole"]:checked') || document.querySelector('input[name="loginRole"]:checked');
		const selectedRole = roleRadio?.value || roleFromBody || 'SENDER';
		
		console.log('Selected role:', selectedRole);
		console.log('Role from body attribute:', roleFromBody);
		console.log('Role radio element:', roleRadio);
		
		// Get form values - use single unified input field
		let email, username;
		
		// Read from the unified login input field
		const loginInput = document.getElementById('loginInput');
		
		if (loginInput) {
			const loginValue = loginInput.value ? loginInput.value.trim() : '';
			console.log('Login input value (raw):', loginInput.value);
			console.log('Login input value (trimmed):', loginValue);
			
			if (selectedRole === 'ADMIN') {
				username = loginValue;
				email = loginValue; // Use username as email for admin login
				console.log('Admin login - username:', username, 'email:', email);
			} else {
				email = loginValue;
				console.log('Email login - email:', email);
			}
		} else {
			console.error('Login input field not found!');
		}
		
		const passwordInput = document.getElementById('password');
		console.log('Password input element:', passwordInput);
		let password = '';
		if (passwordInput) {
			password = passwordInput.value || '';
			console.log('Password length:', password.length, 'Password value:', password ? '***' : 'empty');
		} else {
			console.error('Password input element not found!');
		}
		
		// Clear previous errors
		const errorDiv = f.querySelector('[data-error]');
		if (errorDiv) {
			errorDiv.style.display = 'none';
			errorDiv.textContent = '';
		}
		
		// Validate inputs
		if (selectedRole === 'ADMIN') {
			if (!username || username === '' || !password || password === '') {
				if (errorDiv) {
					errorDiv.textContent = 'Please enter both username and password.';
					errorDiv.style.display = 'block';
				} else {
					alert('Please enter both username and password.');
				}
				return;
			}
		} else {
			if (!email || email === '' || !password || password === '') {
				if (errorDiv) {
					errorDiv.textContent = 'Please enter both email and password.';
					errorDiv.style.display = 'block';
				} else {
					alert('Please enter both email and password.');
				}
				return;
			}
			
			// Validate email format for sender/receiver
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!emailRegex.test(email)) {
				if (errorDiv) {
					errorDiv.textContent = 'Please enter a valid email address.';
					errorDiv.style.display = 'block';
				} else {
					alert('Please enter a valid email address.');
				}
				return;
			}
		}
		
		// Final validation before sending
		if (selectedRole === 'ADMIN') {
			if (!username || username === '' || !email || email === '') {
				console.error('Admin login validation failed - username:', username, 'email:', email);
				if (errorDiv) {
					errorDiv.textContent = 'Please enter a username.';
					errorDiv.style.display = 'block';
				} else {
					alert('Please enter a username.');
				}
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				return;
			}
		} else {
			if (!email || email === '') {
				console.error('Email login validation failed - email:', email);
				if (errorDiv) {
					errorDiv.textContent = 'Please enter an email address.';
					errorDiv.style.display = 'block';
				} else {
					alert('Please enter an email address.');
				}
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				return;
			}
		}
		
		if (!password || password === '') {
			console.error('Password validation failed');
			if (errorDiv) {
				errorDiv.textContent = 'Please enter a password.';
				errorDiv.style.display = 'block';
			} else {
				alert('Please enter a password.');
			}
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = originalBtnText;
			}
			return;
		}
		
		// Ensure email is set for admin (use username)
		if (selectedRole === 'ADMIN' && !email && username) {
			email = username;
			console.log('Setting email from username for admin:', email);
		}
		
		// Final check - read values directly from DOM one more time
		const finalLoginCheck = document.getElementById('loginInput');
		if (finalLoginCheck && finalLoginCheck.value) {
			const finalValue = finalLoginCheck.value.trim();
			if (selectedRole === 'ADMIN') {
				username = finalValue;
				email = finalValue;
				console.log('Final DOM check - username:', username);
			} else {
				email = finalValue;
				console.log('Final DOM check - email:', email);
			}
		}
		
		const finalPasswordCheck = document.getElementById('password');
		if (finalPasswordCheck && finalPasswordCheck.value) {
			password = finalPasswordCheck.value;
			console.log('Final DOM check - password length:', password.length);
		}
		
		const data = {
			email: email || username || '',
			password: password || ''
		};
		
		console.log('=== FINAL VALIDATION ===');
		console.log('Selected role:', selectedRole);
		console.log('Username:', username);
		console.log('Email:', email);
		console.log('Password length:', password ? password.length : 0);
		console.log('Final data object:', JSON.stringify(data));
		console.log('Data.email is empty?', !data.email || data.email === '');
		console.log('Data.password is empty?', !data.password || data.password === '');
		console.log('Attempting login for:', data.email);
		
		// Show loading state
		const submitBtn = document.getElementById('loginSubmitBtn') || f.querySelector('button[type="submit"]') || f.querySelector('button[type="button"]') || f.querySelector('button');
		const originalBtnText = submitBtn?.textContent;
		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = 'Logging in...';
		}
		
		try {
			// Double-check data before sending
			if (!data.email || data.email.trim() === '') {
				console.error('ERROR: Email is empty before sending!');
				if (errorDiv) {
					errorDiv.textContent = 'Email/Username cannot be empty.';
					errorDiv.style.display = 'block';
				}
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				return;
			}
			
			if (!data.password || data.password.trim() === '') {
				console.error('ERROR: Password is empty before sending!');
				if (errorDiv) {
					errorDiv.textContent = 'Password cannot be empty.';
					errorDiv.style.display = 'block';
				}
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				return;
			}
			
			// Verify data one more time
			console.log('=== SENDING REQUEST ===');
			console.log('Data object:', data);
			console.log('Data.email:', data.email, '(type:', typeof data.email, ', length:', data.email ? data.email.length : 0, ')');
			console.log('Data.password:', data.password ? '***' : 'empty', '(length:', data.password ? data.password.length : 0, ')');
			console.log('JSON string:', JSON.stringify(data));
			console.log('Request URL:', API_BASE + '/auth/login');
			
			// Use fetch directly for login (no auth required initially)
			const response = await fetch(API_BASE + '/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Accept': 'application/json'
				},
				body: JSON.stringify(data)
			});
			
			console.log('Response received, status:', response.status);
			
			console.log('Response status:', response.status);
			console.log('Response headers:', response.headers);
			
			if (response?.ok) {
				const result = await response.json();
				console.log('Login successful:', { email: result.email, id: result.id });
				
				// AuthResponse contains: token, id, firstName, lastName, email, phone, role
				const userData = {
					id: result.id,
					firstName: result.firstName,
					lastName: result.lastName,
					email: result.email,
					phone: result.phone,
					role: result.role || 'SENDER' // Default to SENDER if role not provided
				};
				
				setUser(userData);
				
				if (result.token) {
					setToken(result.token);
				} else {
					console.error('No token in response:', result);
					if (submitBtn) {
						submitBtn.disabled = false;
						submitBtn.textContent = originalBtnText;
					}
					if (errorDiv) {
						errorDiv.textContent = 'Login succeeded but no authentication token received. Please try again.';
						errorDiv.style.display = 'block';
					} else {
						alert('Login succeeded but no authentication token received. Please try again.');
					}
					return;
				}
				
				// Update auth UI
				updateAuthUI();
				
				// Show success message
				if (submitBtn) {
					submitBtn.textContent = 'Success! Redirecting...';
				}
				
				// Redirect based on user role
				const userRole = userData.role || 'SENDER';
				setTimeout(() => {
					if (userRole === 'ADMIN') {
						window.location.href = 'admin-dashboard.html';
					} else if (userRole === 'RECEIVER') {
						window.location.href = PAGES.index;
					} else {
						window.location.href = PAGES.index;
					}
				}, 200);
			} else {
				const status = response.status;
				let errorText = 'Invalid credentials';
				try {
					const contentType = response.headers.get('content-type');
					if (contentType && contentType.includes('application/json')) {
						const errorJson = await response.json();
						errorText = errorJson.message || errorJson.error || JSON.stringify(errorJson);
					} else {
						errorText = await response.text();
						if (!errorText || errorText.trim() === '' || errorText.includes('<!doctype')) {
							if (status === 400) {
								errorText = 'Invalid request. Please check your username/email and password.';
							} else if (status === 401) {
								errorText = 'Invalid credentials. Please check your username/email and password.';
							} else {
								errorText = `HTTP ${status}: Login failed`;
							}
						}
					}
				} catch (textErr) {
					console.error('Error reading response:', textErr);
					if (status === 400) {
						errorText = 'Invalid request format. Please check your input.';
					} else if (status === 401) {
						errorText = 'Invalid credentials.';
					} else {
						errorText = `HTTP ${status}: Login failed`;
					}
				}
				console.error('Login failed:', status, errorText);
				
				if (submitBtn) {
					submitBtn.disabled = false;
					submitBtn.textContent = originalBtnText;
				}
				
				if (errorDiv) {
					errorDiv.textContent = errorText || 'Invalid username/email or password. Please check your credentials and try again.';
					errorDiv.style.display = 'block';
				} else {
					alert('Login failed: ' + (errorText || 'Invalid credentials'));
				}
			}
		} catch (err) {
			console.error('Login error:', err);
			
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = originalBtnText;
			}
			
			if (errorDiv) {
				errorDiv.textContent = 'Network error. Please check your connection and try again.';
				errorDiv.style.display = 'block';
			} else {
				alert('Login failed: ' + (err.message || 'Network error. Please check your connection and try again.'));
			}
		}
	}

	async function onSubmitReceiverLogin(e){
        e.preventDefault();
        e.stopPropagation();
        
        const f = e.target;
        if (!f) {
            console.error('Receiver login form element not found');
            alert('Form submission error. Please refresh the page and try again.');
            return;
        }
        
        // Get form values
        const phone = (f.querySelector('#phone') || f.elements?.phone || f['phone'])?.value?.trim();
        const password = (f.querySelector('#password') || f.elements?.password || f['password'])?.value;
        const initialKey = (f.querySelector('#initialKey') || f.elements?.initialKey || f['initialKey'])?.value?.trim();
        
        // Clear previous errors
        const errorDiv = f.querySelector('[data-error]');
        if (errorDiv) {
            errorDiv.style.display = 'none';
            errorDiv.textContent = '';
        }
        
        // Validate inputs
        if (!phone || !password) {
            if (errorDiv) {
                errorDiv.textContent = 'Please enter both phone number and password.';
                errorDiv.style.display = 'block';
            } else {
                alert('Please enter both phone number and password.');
            }
            return;
        }
        
        // Clean phone number and construct email (receiver accounts use email format: receiver_[phone]@receiver.local)
        let cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
        if (!cleanPhone.startsWith('+')) {
            cleanPhone = '+91' + cleanPhone;
        }
        const sanitizedPhone = cleanPhone.replace(/[^0-9]/g, '').substring(0, 15);
        const email = `receiver_${sanitizedPhone}@receiver.local`;
        
        const data = {
            email: email,
            password: password
        };
        
        console.log('Attempting receiver login with email:', email);
        
        // Show loading state
        const submitBtn = f.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn?.textContent;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';
        }
        
        try {
            // Use fetch directly for login
            const response = await fetch(API_BASE + '/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (response?.ok) {
                const result = await response.json();
                console.log('Receiver login successful:', { email: result.email, id: result.id });
                
                // AuthResponse contains: token, id, firstName, lastName, email, phone
                const userData = {
                    id: result.id,
                    firstName: result.firstName,
                    lastName: result.lastName,
                    email: result.email,
                    phone: result.phone,
                    role: result.role || 'RECEIVER' // Default to RECEIVER for receiver login
                };
                
                setUser(userData);
                
                if (result.token) {
                    setToken(result.token);
                } else {
                    console.error('No token in response:', result);
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalBtnText;
                    }
                    if (errorDiv) {
                        errorDiv.textContent = 'Login succeeded but no authentication token received. Please try again.';
                        errorDiv.style.display = 'block';
                    }
                    return;
                }
                
                // Update auth UI
                updateAuthUI();
                
                // Show success message
                if (submitBtn) {
                    submitBtn.textContent = 'Success! Redirecting...';
                }
                
                // Redirect to index.html (receiver dashboard)
                setTimeout(() => {
                    window.location.href = PAGES.index;
                }, 200);
            } else {
                const status = response.status;
                let errorText = 'Invalid phone or password';
                try {
                    errorText = await response.text();
                    if (!errorText || errorText.trim() === '') {
                        errorText = `HTTP ${status}: Login failed`;
                    }
                } catch (textErr) {
                    errorText = `HTTP ${status}: Invalid credentials`;
                }
                console.error('Receiver login failed:', status, errorText);
                
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
                
                if (errorDiv) {
                    errorDiv.textContent = errorText;
                    errorDiv.style.display = 'block';
                } else {
                    alert('Login failed: ' + errorText);
                }
            }
        } catch (err) {
            console.error('Receiver login error:', err);
            
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
            
            if (errorDiv) {
                errorDiv.textContent = 'Network error. Please check your connection and try again.';
                errorDiv.style.display = 'block';
            } else {
                alert('Login failed: ' + (err.message || 'Network error'));
            }
        }
	}

	async function onSubmitSend(e){
		e?.preventDefault?.();
		const f = e.target;
		let recipientPhone = f.to?.value?.trim();
		const recipientEmail = f.recipientEmail?.value?.trim();
		const message = f.message?.value?.trim();
		
		if (!message) {
			alert('Please enter a message to send.');
			return;
		}
		
		// Clean phone number - remove spaces, dashes, parentheses
		if (recipientPhone) {
			recipientPhone = recipientPhone.replace(/[\s\-\(\)]/g, '');
			// Add country code if missing
			if (!recipientPhone.startsWith('+')) {
				recipientPhone = '+91' + recipientPhone;
			}
		}
		
		// Generate encryption key (backend will encrypt the message)
		const encryptionKey = generateRandomBase64Key();
		
		// Send SMS with plain message and key (backend will encrypt it)
		const data = {
			recipientPhone: recipientPhone,
			recipientEmail: recipientEmail || null,
			message: message, // Plain message (backend will encrypt it)
			key: encryptionKey, // Base64 encryption key for backend to use
			keyDisplay: encryptionKey // Display key for receiver
		};
		
		console.log('Sending encrypted SMS to:', recipientPhone, recipientEmail ? 'Email: ' + recipientEmail : '');
		
		try {
			const response = await apiCall('/sms/send', {
				method: 'POST',
				body: JSON.stringify(data)
			});
			
			if (response?.ok) {
				alert('Message sent successfully!\n\nEncryption Key: ' + encryptionKey + '\n\nShare this key with the receiver to decrypt the message.');
				f.reset();
			} else {
				const error = await response?.text();
				alert('Send failed: ' + error);
			}
		} catch (err) {
			alert('Send failed: ' + err.message);
		}
	}

	let autoEncryptTimeout = null;
	let currentKey = null; // Store current key to avoid regenerating if already set
	
	async function prepareKey(inputKey){
		if (!inputKey || inputKey.trim().length === 0) {
			return null;
		}
		
		const trimmed = inputKey.trim();
		
		// Check if it's a Base64 string (contains only Base64 characters and ends with = or ==)
		const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/;
		const isBase64 = base64Pattern.test(trimmed) && trimmed.length >= 32;
		
		if (isBase64) {
			// It's already a Base64 key, use it directly
			return trimmed;
		}
		
		// Check if it's a passphrase (alphanumeric, 10-20 chars)
		const passphrasePattern = /^[A-Za-z0-9]{10,20}$/;
		if (passphrasePattern.test(trimmed)) {
			// Derive Base64 key from passphrase
			try {
				return await deriveBase64KeyFromPassphrase(trimmed);
			} catch (err) {
				console.error('Failed to derive key from passphrase:', err);
				return null;
			}
		}
		
		// If it's a longer alphanumeric string, also derive key from it
		if (/^[A-Za-z0-9]+$/.test(trimmed) && trimmed.length >= 10) {
			try {
				return await deriveBase64KeyFromPassphrase(trimmed);
			} catch (err) {
				console.error('Failed to derive key:', err);
				return null;
			}
		}
		
		// If it doesn't match patterns, treat as raw input and derive key anyway
		try {
			return await deriveBase64KeyFromPassphrase(trimmed);
		} catch (err) {
			console.error('Failed to derive key:', err);
			return null;
		}
	}

	async function autoEncrypt(plaintext, providedKey = null){
		if (!plaintext || plaintext.trim().length === 0) {
			currentKey = null;
			return;
		}
		
		// Use provided key, existing key, or generate new one
		let keyToUse = providedKey;
		if (!keyToUse) {
			const outKey = document.querySelector('[data-output-key]');
			const userInputKey = outKey?.value?.trim();
			
			if (userInputKey) {
				// User has entered a key, prepare it (derive Base64 key if needed)
				keyToUse = await prepareKey(userInputKey);
				if (!keyToUse) {
					console.error('Failed to prepare key from user input');
					alert('Invalid key format. Please enter alphanumeric characters or a valid Base64 key.');
					return;
				}
			} else {
				// No user input, use stored key or generate new one
				keyToUse = currentKey || generateRandomBase64Key();
				// Auto-fill the generated key
				if (outKey && !userInputKey) {
					outKey.value = keyToUse;
				}
			}
		}
		
		// Store the key for future use
		currentKey = keyToUse;
		
		const data = { plaintext: plaintext.trim(), key: keyToUse };
		
		try {
			const response = await apiCall('/encryption/encrypt', {
				method: 'POST',
				body: JSON.stringify(data)
			});
			
			if (response?.ok) {
				currentKey = keyToUse; // Update stored key
				// Ciphertext is generated but not displayed to user
			} else {
				const error = await response?.text();
				console.error('Encryption failed:', error);
			}
		} catch (err) {
			console.error('Auto-encrypt failed:', err);
		}
	}

	async function onSubmitEncrypt(e){
		e?.preventDefault?.();
		// Form submission disabled - auto-encrypt handles it
	}

	async function loadRecentMessages(){
		const user = getUser();
		if (!user) return;
		
		// Check if user is a receiver (email contains @receiver.local or role is RECEIVER)
		const isReceiver = (user.email && user.email.includes('@receiver.local')) || user.role === 'RECEIVER';
		const isSender = !isReceiver;
		
		// Select the correct table based on role - check visible section first
		let table;
		if (isReceiver) {
			const receiverSection = document.getElementById('receiverMessagesSection');
			if (receiverSection && receiverSection.style.display !== 'none') {
				table = receiverSection.querySelector('[data-messages]');
			}
			// Fallback to any receiver table or first table with data-messages
			if (!table) {
				table = document.querySelector('[data-messages]');
			}
		} else {
			const senderSection = document.getElementById('senderMessagesSection');
			if (senderSection && senderSection.style.display !== 'none') {
				table = senderSection.querySelector('[data-messages]');
			}
			// Fallback to any table with data-messages
			if (!table) {
				table = document.querySelector('[data-messages]');
			}
		}
		
		if (!table) return;
		
		const tbody = table.querySelector('tbody');
		if (!tbody) return;
		
		// Update table headers based on role
		const headerRow = table.querySelector('thead tr');
		if (headerRow && isReceiver) {
			// Receiver: Show Time, Sender, Encryption Key columns only
			headerRow.innerHTML = '<th>Time</th><th>Sender</th><th>Encryption Key</th>';
		} else if (headerRow && isSender) {
			// Sender: Show Time, Sender, Receiver, Sender Status, Encryption Key (remove Receiver Status)
			headerRow.innerHTML = '<th>Time</th><th>Sender</th><th>Receiver</th><th>Sender Status</th><th>Encryption Key</th>';
		}
		
		let items = [];
		let html = '';
		
		if (isSender) {
			// Load sent messages for sender
			const res = await apiCall('/sms/messages');
			if (!res?.ok) return;
			items = await res.json();
			const senderLabel = user ? (user.firstName || user.email || 'You') : 'You';
			const sent = items.filter(m => ['SENT','DELIVERED','READ'].includes(String(m.status).toUpperCase()));

			function computeSenderStatus(status){
				const s = String(status||'').toUpperCase();
				if (s === 'PENDING') return 'Sending';
				if (s === 'SENT') return 'Sent';
				if (s === 'DELIVERED' || s === 'READ') return 'Delivered';
				if (s === 'FAILED') return 'Failed';
				return '';
			}

			if (sent.length){
				html += `<tr><td colspan="5" style="font-weight:600;opacity:.8">Sent Messages</td></tr>`;
				sent.slice(0,10).forEach(msg => {
					const statusUpper = String(msg.status).toUpperCase();
					const encryptionKey = msg.encryptionKeyDisplay || msg.encryptionKey || 'N/A';
					html += `
					<tr data-id="${msg.id}" data-status="${statusUpper}">
					<td>${new Date(msg.createdAt).toLocaleTimeString()}</td>
						<td>${senderLabel}</td>
					<td>${msg.recipientPhone}</td>
						<td>${computeSenderStatus(msg.status)}</td>
						<td style="font-family: monospace; font-size: 0.85em; word-break: break-all; max-width: 200px;">${encryptionKey}</td>
					</tr>`;
				});
			}
			
			// After DOM paint, trigger minimal updates (delivered marking)
			const prev = table.getAttribute('data-hash') || '';
			const next = String(html);
			if (prev === next) return; // no changes; prevent reflow/shake
			if (Date.now() < nextAllowedRenderTs) return; // throttle renders right after user clicks
			tbody.innerHTML = html;
			table.setAttribute('data-hash', next);
			
			sent.slice(0,10).forEach(msg => {
				const statusUpper = String(msg.status).toUpperCase();
				if (statusUpper === 'SENT' && !deliveredMarked.has(msg.id)){
					deliveredMarked.add(msg.id);
					setTimeout(async () => {
						try { await apiCall(`/sms/messages/${msg.id}/status?status=DELIVERED`, { method:'POST' }); } catch {}
					}, 1);
				}
			});
		} else if (isReceiver) {
			// Load received messages for receiver
			const res = await apiCall('/sms/messages/received');
			if (!res?.ok) return;
			items = await res.json();
			
			if (!items || !Array.isArray(items) || items.length === 0) {
				html = '<tr><td colspan="3" style="text-align: center; padding: 20px; color: #94a3b8;">No received messages found.</td></tr>';
			} else {
				items.slice(0,10).forEach(m => {
					// Safely parse date - format as MM/DD/YYYY, HH:MM:SS
					let timeStr = 'N/A';
					try {
						if (m.createdAt) {
							const date = new Date(m.createdAt);
							if (!isNaN(date.getTime())) {
								timeStr = date.toLocaleString('en-US', { 
									month: '2-digit', 
									day: '2-digit', 
									year: 'numeric', 
									hour: '2-digit', 
									minute: '2-digit', 
									second: '2-digit' 
								});
							} else {
								timeStr = m.createdAt || 'N/A';
							}
						}
					} catch (e) {
						timeStr = m.createdAt || 'N/A';
					}
					
					const encryptionKey = m.encryptionKeyDisplay || 'N/A';
					const senderInfo = (m.senderName || m.senderEmail || 'Unknown Sender').trim();
					const senderEmail = m.senderEmail || '';
					
					html += `
					<tr data-id="${m.id}">
						<td style="color: #94a3b8; font-size: 0.9em; font-weight: 500;">${timeStr}</td>
						<td style="font-weight: 600; color: #cbd5e1;">
							<span style="display: block;">${senderInfo}</span>
							${senderEmail ? `<span style="font-size: 0.85em; color: #64748b; font-weight: normal;">${senderEmail.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>` : ''}
						</td>
						<td style="font-family: monospace; font-size: 0.85em; word-break: break-all; max-width: 200px;">${encryptionKey}</td>
					</tr>`;
				});
			}
			
			const prev = table.getAttribute('data-hash') || '';
			const next = String(html);
			if (prev === next) return; // no changes; prevent reflow/shake
			if (Date.now() < nextAllowedRenderTs) return; // throttle renders right after user clicks
			tbody.innerHTML = html;
			table.setAttribute('data-hash', next);
		}
	}

	function base64FromBytes(bytes){
		let binary = '';
		const len = bytes.byteLength || bytes.length;
		for (let i=0; i<len; i++) binary += String.fromCharCode(bytes[i]);
		return btoa(binary);
	}

	async function deriveBase64KeyFromPassphrase(passphrase){
		const enc = new TextEncoder();
		const data = enc.encode(passphrase);
		if (window.crypto?.subtle) {
			const digest = await crypto.subtle.digest('SHA-256', data);
			return base64FromBytes(new Uint8Array(digest));
		}
		// Fallback: simple (non-crypto) hash to 32 bytes (not ideal, but ensures availability)
		let h = 2166136261;
		for (let i=0;i<data.length;i++){ h ^= data[i]; h = (h * 16777619) >>> 0; }
		const out = new Uint8Array(32);
		for (let i=0;i<32;i++) out[i] = (h >>> (i%4)*8) & 0xFF;
		return base64FromBytes(out);
	}

	function generateRandomBase64Key(){
		const bytes = new Uint8Array(32);
		(window.crypto||{}).getRandomValues ? crypto.getRandomValues(bytes) : bytes.forEach((_,i)=>bytes[i]=Math.floor(Math.random()*256));
		return base64FromBytes(bytes);
	}

	// Expose for dashboard inline bootstrapping
	window.loadRecentMessages = loadRecentMessages;

    document.addEventListener('click', async (e) => {
        const t = e.target;
        if (!(t instanceof HTMLElement)) return;
        
        // Check if receiver is trying to access blocked links (must check before navbar links)
        const blockedLink = t.closest('a[data-block-receiver]');
        if (blockedLink) {
            const user = getUser();
            const isReceiver = user && user.email && user.email.includes('@receiver.local');
            if (isReceiver) {
                e.preventDefault();
                e.stopPropagation();
                return; // Block navigation for receivers
            }
        }
        
        // Ensure navbar links always navigate cleanly
        const navLink = t.closest('a[data-nav]');
        if (navLink && navLink.getAttribute('href')){
            const href = navLink.getAttribute('href');
            if (href && !href.startsWith('http')) { e.preventDefault(); smoothNavigate(href); return; }
        }
        const action = t.getAttribute('data-action');
        if (action === 'toggle-read'){
            const id = t.getAttribute('data-id');
            const state = (t.getAttribute('data-state')||'').toUpperCase();
            const next = state === 'READ' ? 'DELIVERED' : 'READ';
            nextAllowedRenderTs = Date.now() + 300; // briefly pause auto-repaint to avoid flicker
            const res = await apiCall(`/sms/messages/${id}/status?status=${next}`, { method:'POST' });
            if (res?.ok) {
                // Optimistically update only this row without rebuilding the table
                const row = t.closest('tr');
                if (row){
                    const rstatus = row.querySelector('[data-rstatus]');
                    if (rstatus) rstatus.textContent = (next === 'READ') ? 'Read' : 'Message Received';
                    // Update button text/state
                    t.setAttribute('data-state', next);
                    t.textContent = (next === 'READ') ? 'Mark Unread' : 'Mark Read';
                }
			}
		}

        if (action === 'decrypt-row'){
            const row = t.closest('tr');
            const id = t.getAttribute('data-id');
            // Try to get key from button attribute first, then display field
            const keyValue = t.getAttribute('data-key-value');
            const keyDisplay = row?.querySelector('[data-key-display]')?.value?.trim();
            const key = keyValue || keyDisplay;
            if (!row || !id || !key || key === 'N/A') {
                alert('Please ensure the encryption key is available to decrypt this message');
                return;
            }
            try {
                const res = await apiCall(`/sms/messages/${id}/decrypt`, { method:'POST', body: JSON.stringify({ key }) });
                if (res?.ok){ 
                    const data = await res.json(); 
                    const out = row.querySelector('[data-plain]'); 
                    if (out) out.value = data.plaintext || data.decryptedText || '';
                } else {
                    const err = await res.text();
                    alert('Failed to decrypt: ' + (err || 'Invalid key'));
                }
            } catch (err) {
                alert('Failed to decrypt: ' + (err.message || 'Network error'));
            }
        }
        
        if (action === 'copy-key'){
            const key = t.getAttribute('data-key');
            if (key && key !== 'N/A') {
                navigator.clipboard.writeText(key).then(() => {
                    t.textContent = 'Copied!';
                    setTimeout(() => t.textContent = 'Copy Key', 2000);
                }).catch(() => {
                    // Fallback for older browsers
                    const textarea = document.createElement('textarea');
                    textarea.value = key;
                    document.body.appendChild(textarea);
                    textarea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textarea);
                    t.textContent = 'Copied!';
                    setTimeout(() => t.textContent = 'Copy Key', 2000);
                });
            }
        }
	});

		document.addEventListener('DOMContentLoaded', function(){
		setActiveNav();
		updateAuthUI();
		// Autoload recent messages on pages that have the table
		loadRecentMessages();
			// Smooth, periodic refresh to update Sent/Delivered/Read
			try { setInterval(loadRecentMessages, 5000); } catch {}
			// Bind explicit navigation on all nav links for reliability across browsers
			try {
				document.querySelectorAll('a[data-nav]').forEach(a => {
					a.addEventListener('click', function(e){
						const href = this.getAttribute('href');
						if (!href) return;
						if (href.startsWith('http')) return; // let external links proceed
						e.preventDefault();
						smoothNavigate(href);
					});
				});
			} catch {}
		const lo = document.querySelector('[data-logout]'); if (lo) lo.addEventListener('click', handleLogout);
		const reg = document.querySelector('[data-form="register"]'); 
		if (reg) {
			reg.addEventListener('submit', onSubmitRegister);
			console.log('Register form handler attached');
		} else {
			console.warn('Register form not found');
		}
		const log = document.querySelector('[data-form="login"]'); 
		if (log) {
			log.addEventListener('submit', onSubmitLogin);
			console.log('Login form handler attached');
		}
		
		// Also attach to the login button directly as fallback
		const loginBtn = document.getElementById('loginSubmitBtn');
		if (loginBtn) {
			loginBtn.addEventListener('click', function(e) {
				e.preventDefault();
				e.stopPropagation();
				console.log('Login button clicked directly');
				const form = document.querySelector('[data-form="login"]');
				if (form) {
					onSubmitLogin({ target: form, preventDefault: () => {}, stopPropagation: () => {} });
				}
			});
			console.log('Login button handler attached');
		} else {
			console.warn('Login form not found');
		}
		const snd = document.querySelector('[data-form="send"]'); if (snd) snd.addEventListener('submit', onSubmitSend);
		const enc = document.querySelector('[data-form="encrypt"]'); if (enc) enc.addEventListener('submit', onSubmitEncrypt);
        const rcv = document.querySelector('[data-form="receiver-login"]'); if (rcv) rcv.addEventListener('submit', onSubmitReceiverLogin);
			
			// Create Random Key button handler - only show for receivers, hide for senders
			const createRandomKeyBtn = document.querySelector('[data-create-random-key]'); 
			const keyHelpText = document.getElementById('keyHelpText');
			if (createRandomKeyBtn) {
				const user = getUser();
				const isReceiver = user && user.email && user.email.includes('@receiver.local');
				const isSender = user && !isReceiver;
				
				// Hide button for senders, show for receivers
				if (isSender) {
					createRandomKeyBtn.style.display = 'none';
					if (keyHelpText) {
						keyHelpText.textContent = 'You can enter any alphanumeric key, or it will be generated automatically when you send a message.';
					}
				} else if (isReceiver) {
					createRandomKeyBtn.style.display = 'inline-flex';
					if (keyHelpText) {
						keyHelpText.textContent = 'You can enter any alphanumeric key, or click "Create Random Key" to generate one automatically.';
					}
				}
				
				createRandomKeyBtn.addEventListener('click', async ()=>{
					const keyOutput = document.querySelector('[data-output-key]');
					const plainInput = document.getElementById('plain');
					const plaintext = plainInput?.value?.trim();
					
					if (keyOutput) {
						const randomKey = generateRandomBase64Key();
						keyOutput.value = randomKey;
						currentKey = randomKey; // Update stored key
						
						// If plaintext exists, encrypt with the new key (encryption happens in background, no ciphertext display)
						if (plaintext && plaintext.length > 0) {
							await autoEncrypt(plaintext, randomKey);
						}
					}
				});
			}
			
			// Send SMS Modal functionality
			const sendEnc = document.querySelector('[data-send-encrypted]');
			const sendSmsModal = document.getElementById('sendSmsModal');
			const modalForm = document.getElementById('sendSmsModalForm');
			const modalPhoneInput = document.getElementById('modalPhoneNumber');
			const modalKeyInput = document.getElementById('modalEncryptionKey');
			const modalCreateKeyBtn = document.getElementById('modalCreateRandomKey');
			const modalCancelBtn = document.getElementById('modalCancelBtn');
			const modalError = document.getElementById('modalError');
			let currentPlaintext = '';
			let currentFinalKey = null;
			let currentUserKey = '';
			
			// Function to show modal
			function showSendSmsModal() {
				const f = document.querySelector('[data-form="encrypt"]');
				if (!f) return;
				
				const plain = f.querySelector('#plain')?.value?.trim();
				const keyOutput = f.querySelector('#outputKey');
				const userKey = keyOutput?.value?.trim();
				
				if (!plain) {
					alert('Please enter a message to send.');
					return;
				}
				
				currentPlaintext = plain;
				currentUserKey = userKey || '';
				
				// Prepare the key
				(async () => {
					let finalKey = null;
					if (userKey) {
						finalKey = await prepareKey(userKey);
						if (!finalKey) {
							alert('Invalid key format. Please enter alphanumeric characters or a valid Base64 key.');
							return;
						}
					} else {
						// Generate a random key if user hasn't entered one
						finalKey = generateRandomBase64Key();
						if (keyOutput) keyOutput.value = finalKey;
					}
					
					currentFinalKey = finalKey;
					
					// Ensure encryption is done with the final key
					await autoEncrypt(plain, finalKey);
					
					// Show the key in modal (user-entered key if available, otherwise the generated Base64 key)
					if (modalKeyInput) {
						modalKeyInput.value = userKey || finalKey;
					}
					
					// Clear previous values
					if (modalPhoneInput) modalPhoneInput.value = '';
					if (modalError) {
						modalError.style.display = 'none';
						modalError.textContent = '';
					}
					
					// Show modal
					if (sendSmsModal) {
						sendSmsModal.style.display = 'flex';
					}
				})();
			}
			
			// Function to hide modal
			function hideSendSmsModal() {
				if (sendSmsModal) {
					sendSmsModal.style.display = 'none';
				}
				if (modalError) {
					modalError.style.display = 'none';
					modalError.textContent = '';
				}
			}
			
			// Show modal when Send as SMS button is clicked
			if (sendEnc) {
				sendEnc.addEventListener('click', async () => {
					// Check if user is logged in
					const user = getUser();
					const token = getToken();
					if (!user || !token) {
						alert('Please login first to send messages. Redirecting to login page...');
						location.href = PAGES.login;
						return;
					}
					
					showSendSmsModal();
				});
			}
			
			// Create Random Key button in modal
			if (modalCreateKeyBtn) {
				modalCreateKeyBtn.addEventListener('click', () => {
					const randomKey = generateRandomBase64Key();
					currentFinalKey = randomKey;
					currentUserKey = randomKey; // Store for display
					
					if (modalKeyInput) {
						modalKeyInput.value = randomKey;
					}
					
					// Update the main form key input as well
					const keyOutput = document.querySelector('#outputKey');
					if (keyOutput) keyOutput.value = randomKey;
					
					// Re-encrypt with new key
					if (currentPlaintext) {
						autoEncrypt(currentPlaintext, randomKey);
					}
				});
			}
			
			// Cancel button
			if (modalCancelBtn) {
				modalCancelBtn.addEventListener('click', () => {
					hideSendSmsModal();
				});
			}
			
			// Close modal when clicking outside
			if (sendSmsModal) {
				sendSmsModal.addEventListener('click', (e) => {
					if (e.target === sendSmsModal) {
						hideSendSmsModal();
					}
				});
			}
			
			// Modal form submit
			if (modalForm) {
				modalForm.addEventListener('submit', async (e) => {
					e.preventDefault();
					
					const phone = modalPhoneInput?.value?.trim();
					
					if (!phone) {
						if (modalError) {
							modalError.textContent = 'Please enter a receiver phone number.';
							modalError.style.display = 'block';
						}
						return;
					}
					
				// Clean phone number
				let cleanedPhone = phone.replace(/[\s\-\(\)]/g, '');
				
				if (!cleanedPhone) {
					if (modalError) {
						modalError.textContent = 'Please enter a valid phone number.';
						modalError.style.display = 'block';
					}
					return;
				}
				
				// Add country code if missing
				if (!cleanedPhone.startsWith('+')) {
					cleanedPhone = '+91' + cleanedPhone;
				}
				
				console.log('Modal sending SMS to:', cleanedPhone);
				
				// Ensure we have a key
				if (!currentFinalKey) {
					currentFinalKey = generateRandomBase64Key();
					if (modalKeyInput) modalKeyInput.value = currentFinalKey;
				}
				
			// Show loading state
			const modalSendBtn = document.getElementById('modalSendBtn');
			const originalBtnText = modalSendBtn?.textContent;
			if (modalSendBtn) {
				modalSendBtn.disabled = true;
				modalSendBtn.textContent = '⏳ Sending...';
				modalSendBtn.style.opacity = '0.7';
			}
				
				if (modalError) {
					modalError.style.display = 'none';
					modalError.textContent = '';
				}
				
				try {
					// Send SMS with the encryption key
					const res = await apiCall('/sms/send', { 
						method:'POST', 
						body: JSON.stringify({ 
							recipientPhone: cleanedPhone,
								message: currentPlaintext,
								key: currentFinalKey, // Send the Base64 encryption key
								keyDisplay: currentUserKey || currentFinalKey // Send the display key
							}) 
						});
						
						if (res?.ok) { 
							// Show success message
							const displayKey = currentUserKey || currentFinalKey;
							alert('Message sent successfully!\n\nEncryption Key: ' + displayKey + '\n\nShare this key with the receiver to decrypt the message.');
							
							// Reset main form
							const f = document.querySelector('[data-form="encrypt"]');
							if (f) f.reset();
							const keyOutput = document.querySelector('#outputKey');
							if (keyOutput) keyOutput.value = '';
							
							// Hide modal
							hideSendSmsModal();
							
							// Reset state
							currentPlaintext = '';
							currentFinalKey = null;
							currentUserKey = '';
						} else { 
							let errorMsg = 'Failed to send message';
							try {
								const errText = await res.text();
								if (errText) {
									errorMsg = errText;
								} else {
									errorMsg = `HTTP ${res.status}: ${res.statusText}`;
								}
							} catch (e) {
								errorMsg = `HTTP ${res.status}: ${res.statusText || 'Unknown error'}`;
							}
							
							if (modalError) {
								modalError.textContent = errorMsg;
								modalError.style.display = 'block';
							} else {
								alert('Failed to send: ' + errorMsg);
							}
							
							if (modalSendBtn) {
								modalSendBtn.disabled = false;
								modalSendBtn.textContent = originalBtnText;
							}
						}
					} catch (err) {
						console.error('Send SMS error:', err);
						const errorMsg = err.message || 'Network error. Please check your connection.';
						
						if (modalError) {
							modalError.textContent = errorMsg;
							modalError.style.display = 'block';
						} else {
							alert('Failed to send: ' + errorMsg);
						}
						
						if (modalSendBtn) {
							modalSendBtn.disabled = false;
							modalSendBtn.textContent = originalBtnText;
							modalSendBtn.style.opacity = '1';
						}
					}
				});
			}
			
			// Auto-encrypt on plaintext input
			const plainInput = document.getElementById('plain');
			if (plainInput) {
				plainInput.addEventListener('input', function(){
					const plaintext = this.value?.trim();
					const keyOutput = document.querySelector('[data-output-key]') || document.getElementById('outputKey');
					
					clearTimeout(autoEncryptTimeout);
					autoEncryptTimeout = setTimeout(() => {
						if (!plaintext || plaintext.length === 0) {
							// Clear the key when plaintext is cleared
							if (keyOutput) {
								keyOutput.value = '';
							}
							currentKey = null;
							return;
						}
						// Use key from input field (will be prepared/derived if needed)
						autoEncrypt(this.value, null);
					}, 500);
				});
			}
			
			// Re-encrypt when user manually changes the key
			const keyInput = document.getElementById('outputKey');
			let keyChangeTimeout = null;
			if (keyInput) {
				keyInput.addEventListener('input', function(){
					clearTimeout(keyChangeTimeout);
					keyChangeTimeout = setTimeout(async () => {
						const plainInput = document.getElementById('plain');
						const plaintext = plainInput?.value?.trim();
						if (plaintext && plaintext.length > 0) {
							// User changed the key, re-encrypt with new key
							await autoEncrypt(plaintext, null);
						}
					}, 500);
				});
			}

			// Receiver Registration form handler
			const receiverRegForm = document.querySelector('[data-form="receiver-register"]');
			if (receiverRegForm) {
				receiverRegForm.addEventListener('submit', async (e) => {
					e.preventDefault();
					const form = e.target;
					const phone = form.phone?.value?.trim();
					const password = form.password?.value;
					const confirmPassword = form.confirmPassword?.value;
					const errorDiv = form.querySelector('[data-error]');
					
					// Clear previous errors
					if (errorDiv) {
						errorDiv.style.display = 'none';
						errorDiv.textContent = '';
					}
					
					// Validate inputs
					if (!phone || !password || !confirmPassword) {
						if (errorDiv) {
							errorDiv.textContent = 'Please fill in all fields';
							errorDiv.style.display = 'block';
						}
						return;
					}
					
					// Check password match
					if (password !== confirmPassword) {
						if (errorDiv) {
							errorDiv.textContent = 'Passwords do not match';
							errorDiv.style.display = 'block';
						}
						return;
					}
					
					// Check password strength
					if (password.length < 6) {
						if (errorDiv) {
							errorDiv.textContent = 'Password must be at least 6 characters long';
							errorDiv.style.display = 'block';
						}
						return;
					}
					
					// Clean phone number (remove spaces, dashes, parentheses, etc.)
					let cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
					
					// Ensure phone starts with + or make it valid
					if (!cleanPhone.startsWith('+')) {
						// Add country code if missing (assume +91 for now)
						cleanPhone = '+91' + cleanPhone;
					}
					
					// Create a valid email format (receiver_[sanitizedPhone]@receiver.local)
					const sanitizedPhone = cleanPhone.replace(/[^0-9]/g, '').substring(0, 15);
					const emailSafe = `receiver_${sanitizedPhone}@receiver.local`;
					
					// Create receiver account
					const regData = {
						firstName: 'Receiver',
						lastName: 'User', // lastName is required by backend validation (@NotBlank)
						email: emailSafe,
						phone: cleanPhone,
						password: password
					};
					
					console.log('Registering receiver with data:', { ...regData, password: '***' });
					
					try {
						// Use fetch directly for registration (no auth required)
						const resp = await fetch(API_BASE + '/auth/register', {
							method: 'POST',
							headers: {
								'Content-Type': 'application/json'
							},
							body: JSON.stringify(regData)
						});
						
						if (resp?.ok) {
							const result = await resp.json();
							console.log('Registration successful:', result);
							
							// AuthResponse contains: token, id, firstName, lastName, email, phone, role
							// Store user data from AuthResponse
							const userData = {
								id: result.id,
								firstName: result.firstName,
								lastName: result.lastName,
								email: result.email,
								phone: result.phone,
								role: result.role || 'RECEIVER' // Default to RECEIVER for receiver registration
							};
							
							setUser(userData);
							
							if (result.token) {
								setToken(result.token);
							} else {
								console.error('No token in response:', result);
								if (errorDiv) {
									errorDiv.textContent = 'Registration succeeded but no authentication token received. Please login manually.';
									errorDiv.style.display = 'block';
								}
								return;
							}
							
							// Update auth UI and redirect
							updateAuthUI();
							
							// Small delay to ensure storage is complete
							setTimeout(() => {
								window.location.href = PAGES.index;
							}, 150);
						} else {
							const errorText = await resp.text().catch(() => 'Unknown error');
							console.error('Registration failed:', errorText);
							if (errorDiv) {
								errorDiv.textContent = errorText || 'Registration failed. Please try again.';
								errorDiv.style.display = 'block';
							} else {
								alert('Registration failed: ' + errorText);
							}
						}
					} catch (err) {
						console.error('Receiver registration error:', err);
						if (errorDiv) {
							errorDiv.textContent = 'Failed to create account: ' + (err.message || 'Network error. Please check your connection.');
							errorDiv.style.display = 'block';
						} else {
							alert('Failed to create account: ' + (err.message || 'Network error'));
						}
					}
				});
			}

			// Decrypt form handler
			const decForm = document.querySelector('[data-form="decrypt"]');
			if (decForm) {
				decForm.addEventListener('submit', async (e) => {
					e.preventDefault();
					const messageSelect = document.getElementById('decMessageSelect');
					const keyInput = document.getElementById('decKey');
					const plainOut = document.getElementById('plainOut');
					
					const selectedMessageId = messageSelect?.value?.trim();
					const key = keyInput?.value?.trim();
					
					if (!selectedMessageId || selectedMessageId === '') {
						alert('Please select a message from the dropdown');
						return;
					}
					
					if (!key || key === '') {
						alert('Please enter the encryption key');
						return;
					}
					
					// Get the encrypted message from the selected option or map
					const selectedOption = messageSelect?.options[messageSelect?.selectedIndex];
					const encryptedMessage = selectedOption?.getAttribute('data-encrypted') || 
					                        (receivedMessagesMap[selectedMessageId]?.encryptedMessage);
					
					if (!encryptedMessage) {
						alert('Could not find the encrypted message. Please refresh the page and try again.');
						return;
					}
					
					try {
						const res = await apiCall(`/sms/messages/${selectedMessageId}/decrypt`, {
							method: 'POST',
							body: JSON.stringify({ key })
						});
						
						if (res?.ok) {
							const data = await res.json();
							if (plainOut) {
								plainOut.value = data.plaintext || data.decryptedText || '';
							}
						} else {
							const err = await res.text();
							alert('Failed to decrypt: ' + (err || 'Invalid key or message'));
							if (plainOut) plainOut.value = '';
						}
					} catch (err) {
						alert('Failed to decrypt: ' + (err.message || 'Network error. Please check your connection.'));
						if (plainOut) plainOut.value = '';
					}
				});
			}

		// Store received messages for key lookup
		let receivedMessagesMap = {};
		
		// Auto-fill encryption key when message is selected in dropdown
		const decMessageSelectAuto = document.getElementById('decMessageSelect');
		const decKeyInput = document.getElementById('decKey');
		if (decMessageSelectAuto && decKeyInput) {
			decMessageSelectAuto.addEventListener('change', function() {
				const selectedId = this.value;
				if (selectedId && receivedMessagesMap[selectedId]) {
					const msg = receivedMessagesMap[selectedId];
					const encryptionKey = msg.encryptionKeyDisplay || '';
					if (encryptionKey && encryptionKey !== 'N/A') {
						decKeyInput.value = encryptionKey;
					}
				}
			});
		}
			
		// Load received messages table for receiver dashboard and populate dropdown
		(async function loadReceived(){
				const table = document.querySelector('[data-received]');
				const messageSelect = document.getElementById('decMessageSelect');
				if (!table) return;
				
				// Check if user is logged in
				const user = getUser();
				if (!user) {
					const tbody = table.querySelector('tbody');
					if (tbody) {
						tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">Please login to view received messages.</td></tr>';
					}
						if (messageSelect) {
							messageSelect.innerHTML = '<option value="" disabled selected style="color: #64748b; font-style: italic;">-- Please login first --</option>';
						}
					return;
				}
				
				try {
					const res = await apiCall('/sms/messages/received');
					if (!res) {
						// apiCall returned null (401 redirect)
						return;
					}
					
					if (!res.ok) {
						const errorText = await res.text().catch(() => 'Failed to load messages');
						console.error('Failed to load received messages:', errorText);
						const tbody = table.querySelector('tbody');
						if (tbody) {
							tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 20px; color: #d32f2f;">Error loading messages: ${errorText}</td></tr>`;
						}
						if (messageSelect) {
							messageSelect.innerHTML = '<option value="" disabled selected style="color: #ef4444; font-style: italic;">-- Error loading messages --</option>';
						}
						return;
					}
					
					const items = await res.json().catch(() => []);
					const tbody = table.querySelector('tbody'); 
					if (!tbody) return;
					
					tbody.innerHTML = '';
					
					// Clear and populate message select dropdown
					if (messageSelect) {
						messageSelect.innerHTML = '<option value="" disabled selected style="color: #64748b; font-style: italic;">-- Please select a message from received messages below --</option>';
					}
					
					// Clear messages map
					receivedMessagesMap = {};
					
					if (!items || !Array.isArray(items) || items.length === 0) {
						tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #94a3b8;">No received messages found.</td></tr>';
						if (messageSelect) {
							messageSelect.innerHTML = '<option value="" disabled selected style="color: #64748b; font-style: italic;">-- No messages available --</option>';
						}
					} else {
						items.slice(0,20).forEach(m => {
							// Store message in map for key lookup
							receivedMessagesMap[m.id] = m;
							
						const tr = document.createElement('tr');
						// Safely parse date - format as MM/DD/YYYY, HH:MM:SS
						let timeStr = 'N/A';
						try {
							if (m.createdAt) {
								const date = new Date(m.createdAt);
								if (!isNaN(date.getTime())) {
									timeStr = date.toLocaleString('en-US', { 
										month: '2-digit', 
										day: '2-digit', 
										year: 'numeric', 
										hour: '2-digit', 
										minute: '2-digit', 
										second: '2-digit' 
									});
								} else {
									timeStr = m.createdAt || 'N/A';
								}
							}
						} catch (e) {
							timeStr = m.createdAt || 'N/A';
						}
							
							const encryptionKey = m.encryptionKeyDisplay || 'N/A';
							const senderInfo = (m.senderName || m.senderEmail || 'Unknown Sender').trim();
							const senderEmail = m.senderEmail || '';
							const recipientPhone = m.recipientPhone || 'N/A';
							
						tr.innerHTML = `
							<td style="color: #94a3b8; font-size: 0.9em; font-weight: 500;">${timeStr}</td>
							<td style="font-weight: 600; color: #cbd5e1;">
								<span style="display: block;">${senderInfo}</span>
								${senderEmail ? `<span style="font-size: 0.85em; color: #64748b; font-weight: normal;">${senderEmail.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>` : ''}
							</td>
							<td style="color: #60d9ff; font-family: monospace; font-weight: 500;">${recipientPhone}</td>
							<td>
								<input class="input" type="text" data-key-display value="${encryptionKey.replace(/"/g, '&quot;')}" readonly style="font-family: monospace; font-size: 0.9em; cursor: text; margin-bottom: 5px; background:#1e3a5f; border:2px solid #4f8cff; color:#60d9ff; font-weight:500; letter-spacing:0.5px;" title="Click to select and copy" />
							</td>
							<td><button class="btn" data-action="decrypt-row" data-id="${m.id}" data-key-value="${encryptionKey.replace(/"/g, '&quot;')}" data-encrypted-message="${(m.encryptedMessage || '').replace(/"/g, '&quot;')}" style="background:#4f8cff; border:none; color:white; font-weight:600;">Decrypt</button></td>
							<td><textarea class="input" rows="2" data-plain readonly style="background:#0f1729; border:1px solid #334155; color:#eaf2ff;"></textarea></td>`;
							tbody.appendChild(tr);
							
					// Add option to dropdown with detailed info
					if (messageSelect) {
						const option = document.createElement('option');
						option.value = m.id;
						const safeSenderInfo = senderInfo.replace(/</g, '&lt;').replace(/>/g, '&gt;');
						// Format: "Received message from [sender] to [login number] - [time]"
						const user = getUser();
						const receiverPhone = user?.phone || recipientPhone;
						option.textContent = `Received message from ${safeSenderInfo || 'Unknown'} to ${receiverPhone} - ${timeStr}`;
						option.setAttribute('data-encrypted', m.encryptedMessage || '');
						option.setAttribute('title', `From: ${safeSenderInfo} | To: ${recipientPhone} | Sent: ${timeStr}`);
						messageSelect.appendChild(option);
					}
						});
					}
				} catch (err) {
					console.error('Error loading received messages:', err);
					const tbody = table.querySelector('tbody');
					if (tbody) {
						tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 20px; color: #d32f2f;">Error: ${err.message || 'Failed to load messages'}</td></tr>`;
					}
					if (messageSelect) {
						messageSelect.innerHTML = '<option value="">-- Error loading messages --</option>';
					}
				}
			})();
	});
})();


