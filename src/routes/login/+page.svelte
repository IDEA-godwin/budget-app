<script lang="ts">
	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let errors = $state({ email: '', password: '' });
	let message = $state('');

	function handleLogin(event: SubmitEvent) {
		event.preventDefault();
		errors = { email: '', password: '' };
		message = '';

		const cleanEmail = email.trim();
		if (!cleanEmail) {
			errors.email = 'Enter your email address.';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
			errors.email = 'Enter a valid email address.';
		}

		if (!password) {
			errors.password = 'Enter your password.';
		} else if (password.length < 8) {
			errors.password = 'Your password must be at least 8 characters.';
		}

		if (!errors.email && !errors.password) {
			message = 'Form looks good. Connect this form to your login service to sign in.';
		}
	}
</script>

<svelte:head>
	<title>Log in | Pennywise</title>
	<meta name="description" content="Log in to your Pennywise account." />
</svelte:head>

<main class="page-shell">
	<section class="login-card" aria-labelledby="login-title">
		<a class="brand" href="/login" aria-label="Pennywise home"><span class="brand-mark" aria-hidden="true">P</span><span class="brand-name">Pennywise</span><span class="brand-dot">.</span></a>
		<p class="eyebrow">WELCOME BACK</p>
		<h1 id="login-title">Log in to your account</h1>
		<p class="intro">Keep your finances moving in the right direction.</p>

		<form on:submit={handleLogin} novalidate>
			<div class="field">
				<label for="email">Email address</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="email"
					placeholder="you@example.com"
					bind:value={email}
					aria-invalid={errors.email ? 'true' : 'false'}
					aria-describedby={errors.email ? 'email-error' : undefined}
				/>
				{#if errors.email}<p class="error" id="email-error">{errors.email}</p>{/if}
			</div>

			<div class="field">
				<div class="label-row">
					<label for="password">Password</label>
					<a class="forgot-link" href="mailto:support@pennywise.example?subject=Password%20reset">Forgot password?</a>
				</div>
				<div class="password-wrap">
					<input
						id="password"
						name="password"
						type={showPassword ? 'text' : 'password'}
						autocomplete="current-password"
						placeholder="Enter your password"
						bind:value={password}
						aria-invalid={errors.password ? 'true' : 'false'}
						aria-describedby={errors.password ? 'password-error' : undefined}
					/>
					<button class="visibility-button" type="button" on:click={() => (showPassword = !showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
						{showPassword ? 'Hide' : 'Show'}
					</button>
				</div>
				{#if errors.password}<p class="error" id="password-error">{errors.password}</p>{/if}
			</div>

			<button class="submit-button" type="submit">Log in</button>
			{#if message}<p class="success-message" role="status">{message}</p>{/if}
		</form>

		<p class="signup-prompt">New to Pennywise? <a href="mailto:support@pennywise.example?subject=Create%20account">Create an account</a></p>
	</section>
</main>

<style>
	:global(*) { box-sizing: border-box; }
	:global(body) { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #172a24; background: #f3f7f4; }
	.page-shell { min-height: 100vh; display: grid; place-items: center; padding: 32px 18px; background: radial-gradient(circle at 15% 15%, #e0efe4 0, transparent 32%), #f3f7f4; }
	.login-card { width: min(100%, 440px); padding: 42px; border: 1px solid #e2ebe4; border-radius: 22px; background: white; box-shadow: 0 22px 60px #183c2b12; }
	.brand { display: inline-flex; align-items: center; gap: 9px; margin-bottom: 36px; color: #176b45; font-size: 24px; font-weight: 800; letter-spacing: -1px; text-decoration: none; }
	.brand-mark { display: grid; width: 34px; height: 34px; place-items: center; border-radius: 8px; color: #fff !important; background: #253b3a; font-size: 20px; font-weight: 600; letter-spacing: 0; }
.brand-name { color: #176b45; font-weight: 800; }
.brand-dot { color: #f0a33b; }
	.eyebrow { margin: 0 0 9px; color: #498366; font-size: 11px; font-weight: 800; letter-spacing: 1.8px; }
	h1 { margin: 0; font-size: clamp(26px, 6vw, 32px); letter-spacing: -1px; }
	.intro { margin: 10px 0 30px; color: #687a71; line-height: 1.55; }
	.field { margin-bottom: 21px; }
	label { display: block; margin-bottom: 8px; font-size: 14px; font-weight: 650; }
	.label-row { display: flex; justify-content: space-between; align-items: center; }
	.label-row label { margin-bottom: 8px; }
	input { width: 100%; min-height: 49px; padding: 0 14px; border: 1px solid #d7e1d9; border-radius: 10px; outline: none; color: #172a24; font: inherit; background: #fff; }
	input::placeholder { color: #9aa8a0; }
	input:focus { border-color: #278354; box-shadow: 0 0 0 3px #2783541a; }
	input[aria-invalid="true"] { border-color: #c43d3d; }
	.password-wrap { position: relative; }
	.password-wrap input { padding-right: 70px; }
	.visibility-button { position: absolute; top: 50%; right: 12px; transform: translateY(-50%); border: 0; color: #28734d; background: transparent; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
	.forgot-link, .signup-prompt a { color: #26734b; font-size: 13px; font-weight: 650; text-decoration: none; }
	.forgot-link:hover, .signup-prompt a:hover { text-decoration: underline; }
	.error { margin: 7px 0 0; color: #b52f2f; font-size: 12px; }
	.submit-button { width: 100%; min-height: 50px; margin-top: 5px; border: 0; border-radius: 10px; color: white; background: #176b45; font: inherit; font-weight: 700; cursor: pointer; transition: background 150ms ease, transform 150ms ease; }
	.submit-button:hover { background: #105737; }
	.submit-button:active { transform: translateY(1px); }
	.success-message { margin: 14px 0 0; color: #236b45; font-size: 13px; line-height: 1.5; }
	.signup-prompt { margin: 25px 0 0; color: #708078; text-align: center; font-size: 13px; }
	@media (max-width: 480px) { .login-card { padding: 32px 24px; } }
</style>




