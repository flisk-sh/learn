# A folder takes the place of GitHub, for this repository only. The learner pushes there.
git clone -q --bare . .git/github && git config url."$PWD/.git/github".insteadOf https://github.com/your-name/job-tracker
