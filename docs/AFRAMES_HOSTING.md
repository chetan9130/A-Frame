# A Frames domain and HTTPS

Configured and verified on 2026-12-06.

- Server: `177.7.41.135`
- Application: `/srv/a-frame/app`, managed by `a-frame.service`, port `3103`
- Canonical URL: `https://aframes.com`
- Nginx configuration: `/etc/nginx/sites-available/aframes.com`, enabled through `/etc/nginx/sites-enabled/aframes.com`
- Reference configuration: `deploy/nginx/aframes.com.conf`
- Let's Encrypt certificate: `/etc/letsencrypt/live/aframes.com/`, covering `aframes.com` and `www.aframes.com`
- HTTP challenge webroot: `/var/www/aframes-acme`
- Renewal scheduler: `certbot.timer`
- Renewal deploy hook: `/etc/letsencrypt/renewal-hooks/deploy/aframes-reload-nginx`

The domain previously had no Nginx server block. Requests reached the default Affordable Houses server block, which redirected to `https://affordablehouses.com/` and presented its certificate. A dedicated domain configuration now proxies HTTPS requests to A Frames. HTTP and HTTPS www requests redirect to the canonical URL, retaining paths and query parameters.

The deploy hook validates and reloads Nginx after this certificate renews. Keep the HTTP challenge location accessible for renewal. The initial certificate expires on 2027-03-06; Certbot renews it automatically.

Verify on the server:

```sh
nginx -t
systemctl is-active nginx a-frame
systemctl list-timers certbot.timer
certbot renew --cert-name aframes.com --dry-run --run-deploy-hooks --no-random-sleep-on-renew
```

Verify externally without bypassing certificate validation:

```sh
curl -I http://aframes.com/
curl -I https://aframes.com/
curl -I 'https://www.aframes.com/contact?test=ssl'
```

Expected: HTTP redirects to `https://aframes.com/`, canonical HTTPS returns `200`, and www redirects to `https://aframes.com/contact?test=ssl`.
