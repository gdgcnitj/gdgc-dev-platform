# Production deployment

The public site runs on a `t3.micro` instance in `ap-south-1`.
Merging a release into `main` deploys that commit. The instance was created with
the `hpc-relay` AWS profile. Do not put that profile's keys in GitHub. The user
can start other machines in the account, including GPU instances.

| | |
| --- | --- |
| Instance | `gdgc-web-replacement` in the EC2 console |
| Address | `13.201.196.178` |
| Site | `https://gdgc.hackmol.com` |
| Admin SSH | `ssh -i ~/.ssh/gdgc-web ec2-user@13.201.196.178` |
| CPU credits | Unlimited, so a build is not held to the micro baseline |

The admin private key stays on the machine that created the instance, at
`~/.ssh/gdgc-web` with mode `600`. The deploy private key is
`~/.ssh/gdgc-deploy`. Neither key belongs in git.

## What a release does

`Deploy production` runs only for a push to `main`. It uses the GitHub
environment `production`, which is limited to that branch, and it has no
`GITHUB_TOKEN` permissions. The job checks out nothing and uses no third-party
actions. It opens SSH as `gdgc` and sends one command:

```text
deploy <commit>
```

The commit is `github.sha` for that push. The host must be an IPv4 address, and
the commit must be 40 hex characters. The SSH client checks the pinned host key
and does not accept a new one.

On the instance, `sshd` forces that command for `gdgc`. The authorized key also
sets `command=` and `restrict`, so the key cannot open a shell, forward ports,
or allocate a terminal. The command refuses anything except `deploy` plus a
commit that is already on `origin/main`. It then fetches that branch, checks
the commit out with hooks and symlinks disabled, runs `npm ci` and
`npm run build`, and restarts the service. If the home page does not answer,
it builds the previous commit again.

`gdgc` may restart `gdgc-web` through `sudo` and nothing else. The deploy
script, sudoers file, and authorized keys are owned by root. The app listens
on `127.0.0.1:3000`. nginx serves HTTP on port 80 and HTTPS on port 443.
Cloudflare proxies `gdgc.hackmol.com` and its SSL mode is Full (strict). The origin
certificate is the Let's Encrypt certificate at
`/etc/letsencrypt/live/gdgc.hackmol.com/`. Certbot renews it and reloads nginx.
There is no instance
role and no AWS credentials on the machine. Metadata requires IMDSv2.

Port 22 allows the internet because GitHub-hosted runners do not have a stable
address. Password login and root login are off. Only `ec2-user` and `gdgc` may
authenticate, and `gdgc` cannot get a shell.

## Server settings

Runtime and build settings live in `/etc/gdgc/env`, mode `640`, group `gdgc`.
Registration is stored in the private `gdgc-db` PostgreSQL instance
(`db.t4g.micro`, encrypted, not publicly reachable). Its security group allows
port 5432 only from the site instance. The password stays in that environment
file. `DATABASE_URL` points at the database, and `DATABASE_CA_PATH` points at
the RDS certificate bundle. See [environment settings](environment.md). The next
production deploy rebuilds the app with that file loaded.

A root shell on the instance can seed a commit that is on `develop` or `main`:

```sh
sudo /usr/local/sbin/gdgc-deploy seed <40-hex-sha>
```

That path is not available over the deploy key. The first running commit was
seeded from `develop` so the site was up before this workflow existed on
`main`. The next release replaces it.

## Web server rules

`deploy/nginx-gdgc.conf` is a copy of `/etc/nginx/conf.d/gdgc.conf` on the server. A
release does not install it, so change both together.

Pages can only be read by default. nginx refuses every form submission except on the
pages that have their own block, such as `/events/winterfest-2027/register`. The
[admin panel](admin-panel.md) has one for signing in, signing out, and changing access. It also
answers 503 for the earlier sign-in, application, and `/forms` pages.

To open another form, copy the WinterFest block and change its path. Keep `location =`,
so that only that exact page accepts submissions. Remove the block when the form closes.

Copy the new file to the server, then install it. The site stays up:

```sh
sudo cp -p /etc/nginx/conf.d/gdgc.conf /etc/nginx/gdgc.conf.previous
sudo install -m 644 nginx-gdgc.conf /etc/nginx/conf.d/gdgc.conf
sudo nginx -t && sudo systemctl reload nginx
```

If the test fails, nginx keeps running with the earlier rules. Put
`gdgc.conf.previous` back before anything restarts it.

## GitHub environment

The workflow reads `DEPLOY_HOST`, `DEPLOY_SSH_KEY`, and `DEPLOY_KNOWN_HOSTS` from
the `production` environment. That environment has to allow the `main` branch
only. Creating it needs a repository admin. The account used while this host
was set up has write access, so an admin runs:

```sh
bash deploy/configure-github.sh
```

The script reads `~/.ssh/gdgc-deploy` and the server host key. It does not
print either value.

## Rebuild the host

Nothing in `/etc` moves to a new server by itself. Work through every step, or parts of
the site, such as registration, stop working without a visible error.

1. On a new Amazon Linux 2023 instance, copy `deploy/` to the machine and run
   `sudo bash bootstrap.sh` from that directory. The website stays closed for now.
2. Add the instance to the security group that the database accepts, and move the
   public address to it.
3. Get the HTTPS certificate, then run the script again. It installs the live web server
   rules and the renewal timer:

   ```sh
   sudo dnf install -y python3.12
   sudo python3.12 -m venv /opt/gdgc-certbot
   sudo /opt/gdgc-certbot/bin/pip install certbot
   sudo /opt/gdgc-certbot/bin/certbot certonly --webroot -w /var/www/acme -d gdgc.hackmol.com
   sudo bash bootstrap.sh
   ```

4. Set `DATABASE_URL` in `/etc/gdgc/env`, and install Amazon's database certificate:

   ```sh
   curl -fsSLO https://truststore.pki.rds.amazonaws.com/ap-south-1/ap-south-1-bundle.pem
   sudo install -m 640 -o root -g gdgc ap-south-1-bundle.pem /etc/gdgc/rds-ca.pem
   ```

5. Seed a commit, and replace the `production` environment secrets `DEPLOY_HOST`,
   `DEPLOY_SSH_KEY`, and `DEPLOY_KNOWN_HOSTS`.
6. Send a test registration from the website, and check that it reaches the database.
