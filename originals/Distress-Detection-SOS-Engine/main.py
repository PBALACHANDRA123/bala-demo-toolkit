def contains(text,pattern):
    if not pattern: return False
    text,pattern=text.casefold(),pattern.casefold()
    lps=[0]*len(pattern); j=0
    for i in range(1,len(pattern)):
        while j and pattern[i]!=pattern[j]: j=lps[j-1]
        if pattern[i]==pattern[j]: j+=1
        lps[i]=j
    j=0
    for ch in text:
        while j and ch!=pattern[j]: j=lps[j-1]
        if ch==pattern[j]: j+=1
        if j==len(pattern): return True
    return False

def review(text):
    return any(contains(text,p) for p in ('need help','emergency','call for help'))
