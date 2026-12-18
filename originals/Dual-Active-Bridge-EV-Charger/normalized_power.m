function y = normalized_power(phase)
assert(all(phase >= 0 & phase <= pi/2), "Outside modeled range");
y = 4 .* (phase./pi) .* (1-phase./pi);
end
