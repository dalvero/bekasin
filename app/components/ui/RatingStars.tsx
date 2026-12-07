// app/components/ui/RatingStars.tsx
import { FaStar, FaStarHalfAlt } from "react-icons/fa";

interface RatingStarsProps {
  rating: number;
  starSize?: string;
  className?: string;
}

const RatingStars = ({
  rating,
  starSize = "text-lg",
  className = "",
}: RatingStarsProps) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <FaStar key={`star-${i}`} className={`text-yellow-400 ${starSize}`} />
    );
  }
  if (hasHalfStar) {
    stars.push(
      <FaStarHalfAlt
        key="half-star"
        className={`text-yellow-400 ${starSize}`}
      />
    );
  }
  const emptyStars = 5 - stars.length;
  for (let i = 0; i < emptyStars; i++) {
    stars.push(
      <FaStar key={`empty-${i}`} className={`text-gray-300 ${starSize}`} />
    );
  }
  return <div className={`flex items-center ${className}`}>{stars}</div>;
};

export default RatingStars;
