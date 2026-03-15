const express=require("express");

const app=express();

const port = 9999;

//path set up
const path=require("path")

//views set up
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));

//public set up
app.use(express.static(path.join(__dirname,"public")));

//post request set up
app.use(express.urlencoded({extended:true}));

app.get("/",(req,res)=>{
    res.render("index.ejs")
})

app.post("/search",(req,res)=>{
    console.log(req.body)
    res.redirect(`/profile/${req.body.username}`);
})
app.get("/profile/:username",async(req,res)=>{
    let username=req.params.username;

    let request=await fetch(`https://api.github.com/users/${username}`);
    let user=await request.json();
    res.render("profile.ejs",{user})

})

app.get("/repos/:username",async(req,res)=>{

    let username=req.params.username;

    let userRequest=await fetch(`https://api.github.com/users/${username}`);
    let user=await userRequest.json();

    let reposRequest=await fetch(`https://api.github.com/users/${username}/repos`);
    let repos=await reposRequest.json();

    res.render("repos.ejs",{user,repos});

})

app.get("/analytics/:username",async(req,res)=>{

    let username=req.params.username;

    let userRequest=await fetch(`https://api.github.com/users/${username}`);
    let user=await userRequest.json();

    let repoRequest=await fetch(`https://api.github.com/users/${username}/repos`);
    let repos=await repoRequest.json();

    let totalStars=0;
    let totalForks=0;
    let totalRepos=repos.length;
    const languageMap={};
    const timeLine={};

    let mostUsedLanguage=null;

    for(let i=0;i<totalRepos;i++){
        totalStars+=repos[i].stargazers_count;
        totalForks+=repos[i].forks_count;

        let year=new Date(repos[i].created_at).getFullYear();
        timeLine[year]=(timeLine[year]||0)+1;
        
        let lang=repos[i].language;

        if(lang){
            if(languageMap[lang]){
                languageMap[lang]++;
            }else{
                languageMap[lang]=1;
            }

            if (!mostUsedLanguage || languageMap[lang] > languageMap[mostUsedLanguage]) {
                mostUsedLanguage = lang;
            }
        }

    }

    let topRepo = repos.reduce((max, repo) =>
        repo.stargazers_count > max.stargazers_count ? repo : max
    );



    const timelineLabels=Object.keys(timeLine);
    const timelineCounts=Object.values(timeLine);


    const repoNames=repos.map((el)=>el.name);
    const repoStars=repos.map((el)=>el.stargazers_count);
    const repoForks=repos.map((el)=>el.forks_count);

    

    res.render("analytics.ejs",{
        user,
        totalForks,
        totalStars,
        totalRepos,
        mostUsedLanguage,
        topRepo,
        repoNames,
        repoStars,
        repoForks,
        timelineCounts,
        timelineLabels,
        languageMap
    })
    
    

    
})

app.get("/lang/:username",async(req,res)=>{

    const username=req.params.username;

    let userRequest=await fetch(`https://api.github.com/users/${username}`);
    let user=await userRequest.json();

    let repoRequest=await fetch(`https://api.github.com/users/${username}/repos`);
    let repos=await repoRequest.json();

    const languages={};
    const totalRepos=repos.length;
    let mostUsedLanguage=null;
    for(let i=0;i<totalRepos;i++){
        let lang=repos[i].language;
        if(lang){
            languages[lang]=(languages[lang]||0)+1;

            if(!mostUsedLanguage || languages[lang]>languages[mostUsedLanguage]){
                mostUsedLanguage=lang;
            }
        }
    }

    res.render("languages.ejs",{user,
        languages,
        mostUsedLanguage,
        totalRepos
    })


})

app.use((err,req,res,next)=>{
    console.error(err.message);

    res.render("error.ejs");
})


app.use((req,res)=>{
    res.send("conecting to the server")
})

app.listen(port,()=>{
    console.log("listening....");
})

