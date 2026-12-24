# What a learner does by hand on day 2: these lines go under the <title> of day 1's index.html.
{ sed -n '1,/<title>/p' index.html; cat <<'HTML'; sed '1,/<title>/d' index.html; } > new.html && mv new.html index.html
<meta name="description" content="Haircuts and beards in the old town of Ljubljana. See prices and free times.">
<meta property="og:title" content="Salon Lena">
<meta property="og:description" content="Haircuts and beards in the old town. See free times.">
<meta property="og:image" content="https://flisk.si/assets/og.png">
HTML
