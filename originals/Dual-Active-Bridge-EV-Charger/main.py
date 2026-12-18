from math import pi

def normalized_power(phase):
    if not 0<=phase<=pi/2: raise ValueError('Phase outside modeled range')
    return 4*(phase/pi)*(1-phase/pi)

if __name__=='__main__':
    for i in range(6):
        p=i*pi/10; print(p,normalized_power(p))
