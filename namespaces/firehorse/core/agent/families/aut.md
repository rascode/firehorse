# AUT · Sign in & sign up

> Firehorse v1.0.0-beta.4. Live demo: https://firehorse.design/forms/sign-in-and-sign-up/. Every ID: [index.md](../index.md). Rules: [system.md](../system.md).

Four layouts, all container-sized. Split puts the art beside the form and moves it on top in narrow slots; Card floats the form over full-bleed art; Glass frosts the form over the art; Plain is the form alone.

States, on its page at `#state-<key>` with sub-ID `AUT.<key>`: `default`, `hover` (`:hover`), `checked` (`:checked` or `[aria-checked="true"]` or `[data-state="checked"]`), `loading` (`[aria-busy="true"]` or `[data-state="loading"]`), `invalid` (`:user-invalid` or `[aria-invalid="true"]`), `valid` (`[data-state="met"]`), `long-text`. Missing (no CSS yet): `focus-visible`, `pressed`, `disabled`, `read-only`, `required`, `rtl`.

Layer: composite. Slots: `media` `fields` `meta` `body` `actions` `links` `link`.

Classes: `fh-auth` `fh-auth__art` `fh-auth__panel` `fh-auth__brand` `fh-icon` `fh-segment` `fh-segment--mode` `fh-auth__switch` `fh-sr-only` `fh-auth__head` `fh-auth__form` `fh-field` `fh-input` `fh-input-group` `fh-input-reveal` `fh-auth__row` `fh-check` `fh-button` `fh-divider` `fh-auth__social` `fh-button--etched` `fh-field__hint` `fh-auth__foot` `fh-auth--card` `fh-auth--plain` `fh-auth--glass` `fh-auth__corner` `fh-auth__logo` `fh-auth__method` `fh-auth__forgot` `fh-auth__rules`

## AUT-1 · Layouts

### AUT-1.1 · Split · etched art

```html
<section class="fh-auth" data-tone="teal" aria-label="Sign in or create an account" data-fh="AUT-1.1">
  <div class="fh-auth__art" aria-hidden="true" data-fh-slot="media"></div>
  <div class="fh-auth__panel">
    <p class="fh-auth__brand" data-fh-slot="media"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i><b>Northwind Studio</b></p>
    <fieldset class="fh-segment fh-segment--mode fh-auth__switch" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Account</legend>
      <label><input type="radio" name="auth-split" id="auth-split-in" value="in" checked> Sign in</label>
      <label><input type="radio" name="auth-split" id="auth-split-up" value="up"> Sign up</label>
    </fieldset>
    <header class="fh-auth__head">
      <h3 data-fh-auth="in">Welcome back</h3>
      <h3 data-fh-auth="up">Create your account</h3>
      <p data-fh-auth="in">Sign in to pick up where you left off.</p>
      <p data-fh-auth="up">Two minutes. No card needed.</p>
    </header>
    <form class="fh-auth__form" data-fh-auth="in" method="post" action="/auth/sign-in">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-split-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-split-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-split-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-split-pass" name="password" type="password" autocomplete="current-password" required minlength="8" data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <div class="fh-auth__row"><label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="remember"> Remember me</label><a href="#forms">Forgot password?</a></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Sign in</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <form class="fh-auth__form" data-fh-auth="up" method="post" action="/auth/sign-up">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-split-name">Name</label><input data-fh-slot="input" class="fh-input" id="auth-split-name" name="name" autocomplete="name" required placeholder="Ada Lovelace" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-split-new-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-split-new-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-split-new-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-split-new-pass" name="password" type="password" autocomplete="new-password" required minlength="8" data-fh="FLD" aria-describedby="auth-split-new-pass-hint"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div><p class="fh-field__hint" id="auth-split-new-pass-hint">8 characters or more.</p></div>
      <label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="terms" required> I agree to the terms and privacy policy</label>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Create account</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <p class="fh-auth__foot" data-fh-auth="in">New here? <label for="auth-split-up">Create an account</label></p>
    <p class="fh-auth__foot" data-fh-auth="up">Already have an account? <label for="auth-split-in">Sign in</label></p>
  </div>
</section>
```

### AUT-1.2 · Card · full-bleed art

```html
<section class="fh-auth fh-auth--card" data-tone="violet" aria-label="Sign in or create an account" data-fh="AUT-1.2">
  <div class="fh-auth__art" aria-hidden="true" data-fh-slot="media"></div>
  <div class="fh-auth__panel">
    <p class="fh-auth__brand" data-fh-slot="media"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i><b>Northwind Studio</b></p>
    <fieldset class="fh-segment fh-segment--mode fh-auth__switch" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Account</legend>
      <label><input type="radio" name="auth-card" id="auth-card-in" value="in" checked> Sign in</label>
      <label><input type="radio" name="auth-card" id="auth-card-up" value="up"> Sign up</label>
    </fieldset>
    <header class="fh-auth__head">
      <h3 data-fh-auth="in">Welcome back</h3>
      <h3 data-fh-auth="up">Create your account</h3>
      <p data-fh-auth="in">Sign in to pick up where you left off.</p>
      <p data-fh-auth="up">Two minutes. No card needed.</p>
    </header>
    <form class="fh-auth__form" data-fh-auth="in" method="post" action="/auth/sign-in">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-card-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-card-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-card-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-card-pass" name="password" type="password" autocomplete="current-password" required minlength="8" data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <div class="fh-auth__row"><label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="remember"> Remember me</label><a href="#forms">Forgot password?</a></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Sign in</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <form class="fh-auth__form" data-fh-auth="up" method="post" action="/auth/sign-up">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-card-name">Name</label><input data-fh-slot="input" class="fh-input" id="auth-card-name" name="name" autocomplete="name" required placeholder="Ada Lovelace" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-card-new-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-card-new-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-card-new-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-card-new-pass" name="password" type="password" autocomplete="new-password" required minlength="8" data-fh="FLD" aria-describedby="auth-card-new-pass-hint"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div><p class="fh-field__hint" id="auth-card-new-pass-hint">8 characters or more.</p></div>
      <label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="terms" required> I agree to the terms and privacy policy</label>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Create account</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <p class="fh-auth__foot" data-fh-auth="in">New here? <label for="auth-card-up">Create an account</label></p>
    <p class="fh-auth__foot" data-fh-auth="up">Already have an account? <label for="auth-card-in">Sign in</label></p>
  </div>
</section>
```

### AUT-1.3 · Plain · no art

```html
<section class="fh-auth fh-auth--plain" data-tone="sky" aria-label="Sign in or create an account" data-fh="AUT-1.3">
  <div class="fh-auth__panel">
    <p class="fh-auth__brand" data-fh-slot="media"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i><b>Northwind Studio</b></p>
    <fieldset class="fh-segment fh-segment--mode fh-auth__switch" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Account</legend>
      <label><input type="radio" name="auth-plain" id="auth-plain-in" value="in" checked> Sign in</label>
      <label><input type="radio" name="auth-plain" id="auth-plain-up" value="up"> Sign up</label>
    </fieldset>
    <header class="fh-auth__head">
      <h3 data-fh-auth="in">Welcome back</h3>
      <h3 data-fh-auth="up">Create your account</h3>
      <p data-fh-auth="in">Sign in to pick up where you left off.</p>
      <p data-fh-auth="up">Two minutes. No card needed.</p>
    </header>
    <form class="fh-auth__form" data-fh-auth="in" method="post" action="/auth/sign-in">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-plain-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-plain-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-plain-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-plain-pass" name="password" type="password" autocomplete="current-password" required minlength="8" data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <div class="fh-auth__row"><label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="remember"> Remember me</label><a href="#forms">Forgot password?</a></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Sign in</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <form class="fh-auth__form" data-fh-auth="up" method="post" action="/auth/sign-up">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-plain-name">Name</label><input data-fh-slot="input" class="fh-input" id="auth-plain-name" name="name" autocomplete="name" required placeholder="Ada Lovelace" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-plain-new-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-plain-new-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-plain-new-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-plain-new-pass" name="password" type="password" autocomplete="new-password" required minlength="8" data-fh="FLD" aria-describedby="auth-plain-new-pass-hint"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div><p class="fh-field__hint" id="auth-plain-new-pass-hint">8 characters or more.</p></div>
      <label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="terms" required> I agree to the terms and privacy policy</label>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Create account</button>
      <p class="fh-divider" data-fh="DET" data-fh-slot="body">or</p>
      <div class="fh-auth__social">
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--github" aria-hidden="true"></i>GitHub</button>
        <button class="fh-button fh-button--etched" type="button" data-fh="BTN-2.1" data-fh-slot="links"><i class="fh-icon fh-icon--mail" aria-hidden="true"></i>Email a link</button>
      </div>
    </form>
    <p class="fh-auth__foot" data-fh-auth="in">New here? <label for="auth-plain-up">Create an account</label></p>
    <p class="fh-auth__foot" data-fh-auth="up">Already have an account? <label for="auth-plain-in">Sign in</label></p>
  </div>
</section>
```

### AUT-1.4 · Glass · frosted over art

```html
<section class="fh-auth fh-auth--glass" data-tone="orange" aria-label="Sign in or create an account" data-fh="AUT-1.4">
  <div class="fh-auth__art" aria-hidden="true" data-fh-slot="media"></div>
  <div class="fh-auth__corner">
    <fieldset class="fh-segment fh-segment--mode" data-fh-size="sm" data-fh="SEG" data-fh-slot="fields"><legend class="fh-sr-only">Colour scheme</legend><label><input type="radio" name="auth-glass-scheme" value="light" checked> Light</label><label><input type="radio" name="auth-glass-scheme" value="dark"> Dark</label></fieldset>
  </div>
  <div class="fh-auth__panel">
    <p class="fh-auth__brand"><span class="fh-auth__logo" style="--fh-auth-logo: none" aria-hidden="true" data-fh-slot="media"></span><b>Northwind Studio</b></p>
    <fieldset class="fh-segment fh-segment--mode fh-auth__switch" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Account</legend>
      <label><input type="radio" name="auth-glass" id="auth-glass-in" value="in" checked> Sign in</label>
      <label><input type="radio" name="auth-glass" id="auth-glass-up" value="up"> Sign up</label>
    </fieldset>
    <header class="fh-auth__head">
      <h3 data-fh-auth="in">Welcome back</h3>
      <h3 data-fh-auth="up">Create your account</h3>
      <p data-fh-auth="in">Sign in to pick up where you left off.</p>
      <p data-fh-auth="up">Two minutes. No card needed.</p>
    </header>
    <form class="fh-auth__form" data-fh-auth="in" method="post" action="/auth/sign-in">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-glass-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-glass-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-glass-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-glass-pass" name="password" type="password" autocomplete="current-password" required minlength="8" data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <div class="fh-auth__row"><label class="fh-check" data-fh="CHO" data-fh-slot="fields"><input type="checkbox" name="remember"> Remember me</label><a href="#forms">Forgot password?</a></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Sign in</button>
    </form>
    <form class="fh-auth__form" data-fh-auth="up" method="post" action="/auth/sign-up">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-glass-name">Name</label><input data-fh-slot="input" class="fh-input" id="auth-glass-name" name="name" autocomplete="name" required placeholder="Ada Lovelace" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-glass-new-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-glass-new-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-glass-new-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-glass-new-pass" name="password" type="password" autocomplete="new-password" required minlength="8" data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Create account</button>
    </form>
    <p class="fh-auth__foot" data-fh-auth="in">New here? <label for="auth-glass-up">Create an account</label></p>
    <p class="fh-auth__foot" data-fh-auth="up">Already have an account? <label for="auth-glass-in">Sign in</label></p>
  </div>
</section>
```

## AUT-2 · Method

### AUT-2.1 · Method · password or email link

```html
<section class="fh-auth" data-tone="lime" aria-label="Sign in or create an account" data-fh="AUT-2.1">
  <div class="fh-auth__art" aria-hidden="true" data-fh-slot="media"></div>
  <div class="fh-auth__panel">
    <p class="fh-auth__brand" data-fh-slot="media"><i class="fh-icon fh-icon--shield-check" aria-hidden="true"></i><b>Northwind</b> Admin</p>
    <fieldset class="fh-segment fh-segment--mode fh-auth__switch" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Account</legend>
      <label><input type="radio" name="auth-method-mode" id="auth-method-in" value="in" checked> Sign in</label>
      <label><input type="radio" name="auth-method-mode" id="auth-method-up" value="up"> Create account</label>
    </fieldset>
    <header class="fh-auth__head">
      <h3 data-fh-auth="in">Welcome back</h3>
      <h3 data-fh-auth="up">Create your account</h3>
      <p data-fh-auth="in">Sign in to pick up where you left off.</p>
      <p data-fh-auth="up">We email you a link to verify your address.</p>
    </header>
    <fieldset class="fh-segment fh-segment--mode fh-auth__method" data-fh-size="sm" data-fh-auth="in" data-fh="SEG" data-fh-slot="fields">
      <legend class="fh-sr-only">Sign in with</legend>
      <label><input type="radio" name="auth-method-how" value="password" checked> Password</label>
      <label><input type="radio" name="auth-method-how" value="link"> Email link</label>
    </fieldset>
    <form class="fh-auth__form" data-fh-auth="in" data-fh-method="password" method="post" action="/auth/sign-in">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-method-id">Username or email</label><input data-fh-slot="input" class="fh-input" id="auth-method-id" name="identifier" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="yourname" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-method-pass">Password</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><input class="fh-input" id="auth-method-pass" name="password" type="password" autocomplete="current-password" required data-fh="FLD"><button class="fh-input-reveal" type="button" aria-label="Show password" aria-pressed="false"></button></div></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Sign in</button>
    </form>
    <details class="fh-auth__forgot" data-fh-auth="in" data-fh-method="password">
      <summary>Forgot password?</summary>
      <form class="fh-auth__form" method="post" action="/auth/forgot">
        <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="link"><label for="auth-method-reset">Username or email</label><input data-fh-slot="input" class="fh-input" id="auth-method-reset" name="identifier" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="yourname" data-fh="FLD"></div>
        <button class="fh-button fh-button--etched" type="submit" data-fh="BTN-2.1" data-fh-slot="link">Send reset link</button>
      </form>
    </details>
    <form class="fh-auth__form" data-fh-auth="in" data-fh-method="link" method="post" action="/auth/link">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-method-link">Username or email</label><input data-fh-slot="input" class="fh-input" id="auth-method-link" name="identifier" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="yourname" data-fh="FLD" aria-describedby="auth-method-link-hint"><p class="fh-field__hint" id="auth-method-link-hint">We email a one-time link to the address on your account.</p></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Email me a link</button>
    </form>
    <form class="fh-auth__form" data-fh-auth="up" method="post" action="/auth/sign-up">
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-method-new-email">Email</label><input data-fh-slot="input" class="fh-input" id="auth-method-new-email" name="email" type="email" autocomplete="email" required placeholder="you@company.com" data-fh="FLD"></div>
      <div class="fh-field" data-fh="FLD-4.1" data-fh-slot="fields"><label for="auth-method-user">Username</label><div data-fh-slot="input" class="fh-input-group" data-fh="FLD"><span aria-hidden="true">@</span><input class="fh-input" id="auth-method-user" name="username" autocomplete="username" required placeholder="yourname" aria-describedby="auth-method-rules" data-fh="FLD"></div>
        <ul class="fh-auth__rules" id="auth-method-rules"><li data-state="met">3–32 chars</li><li data-state="met">Starts with a letter</li><li data-state="met">Letters, numbers, _ only</li><li data-state="checking">Checking…</li></ul></div>
      <button class="fh-button" type="submit" data-fh="BTN" data-fh-slot="actions">Send verification link</button>
    </form>
    <p class="fh-auth__foot" data-fh-auth="in">New here? <label for="auth-method-up">Create an account</label></p>
    <p class="fh-auth__foot" data-fh-auth="up">Already have an account? <label for="auth-method-in">Sign in</label></p>
  </div>
</section>
```
