const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
  getStats,
} = require('../controllers/postController');

// Stats route must be before /:id to prevent matching 'stats' as an id
router.get('/stats', getStats);

router.route('/')
  .get(getPosts)
  .post(createPost);

router.route('/:id')
  .get(getPostById)
  .put(updatePost)
  .delete(deletePost);

router.post('/:id/like', likePost);

module.exports = router;
