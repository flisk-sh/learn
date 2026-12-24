# What a learner does by hand on day 3: the form goes into index.html, just before </body>.
{ sed '/<\/body>/,$d' index.html; cat form.html; printf '</body>\n</html>\n'; } > new.html && mv new.html index.html
