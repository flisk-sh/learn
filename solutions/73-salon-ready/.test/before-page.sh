# What a learner does by hand on day 2: these lines go under the <title> of day 1's index.html.
sed -i '/<title>/r /dev/stdin' index.html <<'HTML'
<meta name="description" content="Haircuts and beards in the old town of Ljubljana. See prices and free times.">
<meta property="og:title" content="Salon Lena">
<meta property="og:description" content="Haircuts and beards in the old town. See free times.">
<meta property="og:image" content="https://flisk.si/assets/og.png">
HTML
